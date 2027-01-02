/**
 * Files a model writes in a reply. The system prompt asks for a fenced block whose opening line carries the
 * language and a file name (```html quiz.html); such a block shows as a file card that opens in the canvas.
 * The file is the block's text, so it is stored, kept and deleted with the message.
 */
import { errorFrom } from "./api";

/** web: shown in a sandboxed frame. doc: Markdown, downloaded as Word or PDF. slides: Markdown, as PowerPoint or PDF. table: CSV. model: 3D (model3d.ts). code: text only. */
export type FileKind = "web" | "doc" | "slides" | "table" | "model" | "code";

export interface ReplyFile {
  name: string;
  kind: FileKind;
  lang: string;
  text: string;
}

const NAME = /^[^\\/:*?"<>|\u0000-\u001f]{1,100}\.[a-z0-9]{1,10}$/i;
// Names a model may give a Markdown document; the download is a real .docx for all but .md and .pdf.
const DOC_EXT = new Set(["md", "markdown", "docx", "doc", "odt", "rtf", "pdf"]);
const SLIDES_EXT = new Set(["pptx", "ppt", "odp", "key"]);
const TABLE_EXT = new Set(["csv", "tsv", "xlsx", "xls", "ods"]);
const WEB_EXT = new Set(["html", "htm", "svg"]);
// Names a model may give a 3D shape. A script under any of them is run and downloads as .stl.
const MODEL_EXT = new Set(["stl", "jscad", "obj", "3mf", "glb", "gltf", "step", "stp", "ply", "blend", "fbx"]);
const SCRIPT_LANG = new Set(["js", "javascript", "jscad"]);
// Text saved under one of these names would be a broken file.
const BINARY_EXT = new Set(["zip", "png", "jpg", "jpeg", "gif", "webp", "mp3", "mp4", "exe", "ipa", "apk", "3mf", "glb", "blend", "fbx"]);

function withExtension(name: string, ext: string): string {
  return `${name.slice(0, name.lastIndexOf("."))}.${ext}`;
}

/** The file in a code block, or null for an ordinary snippet. `meta` is the opening line after the language. */
export function replyFile(lang: string | undefined, meta: string | undefined, text: string): ReplyFile | null {
  const language = (lang ?? "").toLowerCase();
  const given = (meta ?? "").trim().replace(/^(?:title|file|filename|name)=/i, "").replace(/^(["'])(.*)\1$/, "$2");
  if (!NAME.test(given)) {
    // A whole page or drawing without a name is still worth opening.
    if (/^\s*(?:<!doctype html|<html[\s>])/i.test(text)) return { name: "page.html", kind: "web", lang: "html", text };
    if (language === "svg" && /<svg[\s>]/i.test(text)) return { name: "drawing.svg", kind: "web", lang: "svg", text };
    return null;
  }
  const ext = given.slice(given.lastIndexOf(".") + 1).toLowerCase();
  if (MODEL_EXT.has(ext) && SCRIPT_LANG.has(language)) return { name: withExtension(given, "stl"), kind: "model", lang: "jscad", text };
  // A mesh written out as text.
  if (ext === "stl" || ext === "obj") return { name: given, kind: "model", lang: ext, text };
  if (BINARY_EXT.has(ext)) return null;
  if (WEB_EXT.has(ext)) return { name: given, kind: "web", lang: ext === "svg" ? "svg" : "html", text };
  if (DOC_EXT.has(ext)) {
    const keep = ext === "md" || ext === "markdown" || ext === "pdf";
    return { name: keep ? given : withExtension(given, "docx"), kind: "doc", lang: "markdown", text };
  }
  if (SLIDES_EXT.has(ext)) return { name: withExtension(given, "pptx"), kind: "slides", lang: "markdown", text };
  if (TABLE_EXT.has(ext)) return { name: ext === "tsv" ? given : withExtension(given, "csv"), kind: "table", lang: "csv", text };
  return { name: given, kind: "code", lang: language, text };
}

/** The same document in its other format: PDF for a Word or PowerPoint file, Word for a PDF. */
export function otherFormat(file: ReplyFile): ReplyFile | null {
  if (file.kind !== "doc" && file.kind !== "slides") return null;
  return { ...file, name: withExtension(file.name, /\.pdf$/i.test(file.name) ? "docx" : "pdf") };
}

/** Rows of a CSV (or TSV) text: quoted cells may hold separators, line breaks and doubled quotes. */
export function parseTable(text: string, separator: "," | "\t"): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else quoted = false;
    } else if (c === '"' && !cell.trim()) {
      cell = "";
      quoted = true;
    } else if (c === separator) {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows.filter((r) => r.some((value) => value.trim()));
}

/**
 * The page's own rules: inline code and styles, embedded pictures, and no network at all. A page may contain
 * things from the chat, and the model may have read a hostile website, so nothing in it can phone home.
 * The frame is also sandboxed without allow-same-origin (no cookies, no access to the app), and the app's
 * frame-src header (next.config.ts) stops it from navigating itself to another site.
 */
const FRAME_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline' 'unsafe-eval'",
  "style-src 'unsafe-inline'",
  "img-src data: blob:",
  "media-src data: blob:",
  "font-src data:",
  "form-action 'none'",
].join("; ");

/** The document for the preview frame. The policy comes first, so it covers everything the file contains. */
export function frameDocument(file: ReplyFile): string {
  const body = file.text.replace(/^\s*(?:<\?xml[^>]*>\s*)?(?:<!doctype[^>]*>)?/i, "");
  const head = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${FRAME_CSP}"><meta name="viewport" content="width=device-width, initial-scale=1"><base href="about:srcdoc">`;
  return file.lang === "svg"
    ? `${head}<style>body{margin:0;min-height:100vh;display:grid;place-items:center}svg{max-width:100%;max-height:100vh}</style>${body}`
    : head + body;
}

const MIME: Record<string, string> = { html: "text/html", htm: "text/html", svg: "image/svg+xml", csv: "text/csv", md: "text/markdown" };

/** The server turns Office files into PDFs (LibreOffice), which takes a few seconds. */
async function toPdf(type: "docx" | "pptx", office: Blob): Promise<Blob> {
  const res = await fetch(`/api/files/pdf?type=${type}`, {
    method: "POST",
    headers: { "Content-Type": "application/octet-stream" },
    body: office,
  });
  if (!res.ok) throw await errorFrom(res);
  return res.blob();
}

async function fileBlob(file: ReplyFile): Promise<Blob> {
  const ext = file.name.slice(file.name.lastIndexOf(".") + 1).toLowerCase();
  if (file.kind === "slides") {
    const deck = await (await import("./pptx")).markdownToPptx(file.text);
    return ext === "pdf" ? toPdf("pptx", deck) : deck;
  }
  if (file.kind === "doc" && (ext === "docx" || ext === "pdf")) {
    const document = await (await import("./docx")).markdownToDocx(file.text);
    return ext === "pdf" ? toPdf("docx", document) : document;
  }
  if (ext === "stl") {
    const { modelTriangles, stlBlob } = await import("./model3d");
    return stlBlob(await modelTriangles(file));
  }
  // Excel only reads a CSV as UTF-8 (Vietnamese!) when it starts with a byte order mark.
  return new Blob([file.kind === "table" ? `\uFEFF${file.text}` : file.text], { type: `${MIME[ext] ?? "text/plain"};charset=utf-8` });
}

export async function downloadFile(file: ReplyFile): Promise<void> {
  const url = URL.createObjectURL(await fileBlob(file));
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
