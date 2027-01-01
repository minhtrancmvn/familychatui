/**
 * 3D models in replies. A model (AI) writes either a JSCAD script or a plain-text STL/OBJ mesh; both become a
 * list of triangles, which the canvas shows and the download writes as a binary STL.
 *
 * Scripts are untrusted, so they run in a Worker inside a hidden sandboxed frame: no cookies, no access to the
 * app, no network, and off the page's own thread, so an endless loop can be stopped. Only numbers come back.
 */
import type { ReplyFile } from "@/lib/files";

/** Nine numbers (three corners) per triangle, in mm, Z up. */
export type Triangles = Float32Array;

const TIMEOUT_MS = 30_000;

const FRAME = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:"><script>
addEventListener("message", ({ data }) => {
  const reply = (message) => parent.postMessage(message, "*");
  const worker = new Worker(URL.createObjectURL(new Blob([data.engine], { type: "text/javascript" })));
  worker.onmessage = (e) => reply(e.data);
  worker.onerror = (e) => reply({ error: e.message || "The worker stopped" });
  worker.postMessage(data.source);
}, { once: true });
</script>`;

let engine: Promise<string> | null = null;

function loadEngine(): Promise<string> {
  engine ??= fetch("/model-engine").then((res) => {
    if (!res.ok) throw new Error(`model-engine: HTTP ${res.status}`);
    return res.text();
  });
  // A dropped connection shouldn't stick.
  engine.catch(() => (engine = null));
  return engine;
}

async function runScript(source: string): Promise<Triangles> {
  const code = await loadEngine();
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-scripts");
  frame.hidden = true;
  frame.srcdoc = FRAME;
  let onMessage: ((e: MessageEvent) => void) | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await new Promise<Triangles>((resolve, reject) => {
      onMessage = (e) => {
        if (e.source !== frame.contentWindow) return;
        const { positions, error } = (e.data ?? {}) as { positions?: unknown; error?: unknown };
        if (positions instanceof Float32Array) resolve(positions);
        else reject(new Error(String(error).slice(0, 300)));
      };
      window.addEventListener("message", onMessage);
      timer = setTimeout(() => reject(new Error("The script took too long")), TIMEOUT_MS);
      frame.onload = () => frame.contentWindow?.postMessage({ engine: code, source }, "*");
      document.body.appendChild(frame);
    });
  } finally {
    clearTimeout(timer);
    if (onMessage) window.removeEventListener("message", onMessage);
    // Also ends the worker, whatever it is doing.
    frame.remove();
  }
}

function parseStl(text: string): Triangles {
  const out: number[] = [];
  for (const m of text.matchAll(/^\s*vertex\s+(\S+)\s+(\S+)\s+(\S+)/gim)) out.push(Number(m[1]), Number(m[2]), Number(m[3]));
  return new Float32Array(out);
}

function parseObj(text: string): Triangles {
  const points: number[][] = [];
  const out: number[] = [];
  for (const line of text.split("\n")) {
    const [type, ...rest] = line.trim().split(/\s+/);
    if (type === "v") points.push(rest.slice(0, 3).map(Number));
    else if (type === "f") {
      // "7", "7/1" or "7/1/3"; negative numbers count back from the latest point.
      const corners = rest.map((c) => parseInt(c, 10)).map((i) => points[i < 0 ? points.length + i : i - 1]);
      if (corners.includes(undefined as never)) throw new Error("A face uses a point that isn't there");
      for (let i = 2; i < corners.length; i++) out.push(...corners[0], ...corners[i - 1], ...corners[i]);
    }
  }
  return new Float32Array(out);
}

async function build(file: ReplyFile): Promise<Triangles> {
  const triangles = file.lang === "stl" ? parseStl(file.text) : file.lang === "obj" ? parseObj(file.text) : await runScript(file.text);
  if (!triangles.length || triangles.length % 9 || !triangles.every(Number.isFinite)) throw new Error("The file holds no usable shape");
  return triangles;
}

// The card, the open canvas and the download share one result. Only the latest few are kept.
const built = new Map<string, Promise<Triangles>>();

export function modelTriangles(file: ReplyFile): Promise<Triangles> {
  const key = `${file.lang}\n${file.text}`;
  let result = built.get(key);
  if (!result) {
    result = build(file);
    built.set(key, result);
    result.catch(() => built.delete(key));
    if (built.size > 4) built.delete(built.keys().next().value!);
  }
  return result;
}

/** True when every edge is shared by two triangles facing the same way: what a 3D printer's software needs. */
export function isClosed(triangles: Triangles): boolean {
  const ids = new Map<string, number>();
  const edges = new Map<string, number>();
  for (let i = 0; i < triangles.length; i += 9) {
    const [a, b, c] = [0, 3, 6].map((o) => {
      const key = `${triangles[i + o]},${triangles[i + o + 1]},${triangles[i + o + 2]}`;
      if (!ids.has(key)) ids.set(key, ids.size);
      return ids.get(key)!;
    });
    for (const [from, to] of [[a, b], [b, c], [c, a]]) {
      if (from === to) continue;
      const key = from < to ? `${from},${to}` : `${to},${from}`;
      edges.set(key, (edges.get(key) ?? 0) + (from < to ? 1 : -1));
    }
  }
  return [...edges.values()].every((n) => n === 0);
}

export function stlBlob(triangles: Triangles): Blob {
  const count = triangles.length / 9;
  const view = new DataView(new ArrayBuffer(84 + count * 50));
  view.setUint32(80, count, true);
  for (let i = 0, at = 84; i < triangles.length; i += 9, at += 50) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = triangles.subarray(i, i + 9);
    const n = [
      (by - ay) * (cz - az) - (bz - az) * (cy - ay),
      (bz - az) * (cx - ax) - (bx - ax) * (cz - az),
      (bx - ax) * (cy - ay) - (by - ay) * (cx - ax),
    ];
    const length = Math.hypot(...n) || 1;
    n.forEach((v, k) => view.setFloat32(at + k * 4, v / length, true));
    for (let k = 0; k < 9; k++) view.setFloat32(at + 12 + k * 4, triangles[i + k], true);
  }
  return new Blob([view], { type: "model/stl" });
}
