import type { NextRequest } from "next/server";

import { officeToPdf } from "@/server/extract";
import { json, requireProfile } from "@/server/session";

const MAX_BYTES = 10 * 1024 * 1024;

/**
 * Turns a Word or PowerPoint file the browser just made into a PDF. Body: the file. Query: ?type=docx|pptx.
 * Nothing is stored.
 */
export async function POST(req: NextRequest) {
  const auth = requireProfile(req);
  if (auth instanceof Response) return auth;
  const type = req.nextUrl.searchParams.get("type");
  if (type !== "docx" && type !== "pptx") return json({ error: "unsupported" }, 415);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) return json({ error: "too-big" }, 413);
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.byteLength > MAX_BYTES) return json({ error: "too-big" }, 413);
  // Both are zip files.
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) return json({ error: "unsupported" }, 415);
  try {
    const pdf = await officeToPdf(type, bytes);
    return new Response(new Uint8Array(pdf), { headers: { "Content-Type": "application/pdf", "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[pdf]", (err as Error).message);
    return json({ error: "failed" }, 422);
  }
}
