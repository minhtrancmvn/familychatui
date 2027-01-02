import { readFile } from "node:fs/promises";
import path from "node:path";

// Made once by `next build`; the running server needs none of these files.
export const dynamic = "force-static";

const read = (file: string, encoding: BufferEncoding = "utf8") =>
  readFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ process.cwd(), file), encoding);

/** One script with everything the 3D model worker needs, since its sandbox can't load anything itself. */
export async function GET() {
  const [jscad, manifold, wasm, letters, worker] = await Promise.all([
    read("node_modules/@jscad/modeling/dist/jscad-modeling.min.js"),
    read("node_modules/manifold-3d/manifold.js"),
    read("node_modules/manifold-3d/manifold.wasm", "base64"),
    read("src/app/model-engine/letters.json"),
    read("src/app/model-engine/worker.js"),
  ]);
  // manifold.js is an ES module; the worker is a classic script. The address is never fetched (worker.js passes
  // the .wasm bytes in), but it has to be a valid one.
  const classic = manifold.replace(/export\s+default\s+Module\s*;?/, "").replaceAll("import.meta.url", '"https://engine.invalid/"');
  if (classic.length === manifold.length || /\bexport\s|import\.meta/.test(classic)) throw new Error("manifold.js changed shape: update this route");
  return new Response([jscad, classic, `const MANIFOLD_WASM = "${wasm}";`, `const LETTERS = ${letters};`, worker].join("\n;\n"), {
    headers: { "Content-Type": "text/javascript; charset=utf-8" },
  });
}
