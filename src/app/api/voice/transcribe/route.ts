import type { NextRequest } from "next/server";

import { json, requireProfile } from "@/server/session";
import { transcribe } from "@/server/voice";

const MAX_BYTES = 15 * 1024 * 1024;
// What browsers record: WebM (Chrome, Firefox) or MP4 (Safari).
const NAMES: Record<string, string> = { "audio/webm": "voice.webm", "audio/mp4": "voice.m4a", "audio/ogg": "voice.ogg" };

/** Turns a recording into text: the audio as raw bytes in, { text } out. Query: ?type=<its MIME type>. The recording isn't kept. */
export async function POST(req: NextRequest) {
  const auth = requireProfile(req);
  if (auth instanceof Response) return auth;
  const type = (req.nextUrl.searchParams.get("type") ?? "").split(";")[0].trim().toLowerCase();
  const name = NAMES[type];
  if (!name) return json({ error: "unsupported" }, 415);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) return json({ error: "too-big" }, 413);
  const audio = new Blob([await req.arrayBuffer()], { type });
  if (audio.size > MAX_BYTES) return json({ error: "too-big" }, 413);
  if (!audio.size) return json({ text: "" });
  try {
    return json({ text: await transcribe(audio, name, AbortSignal.any([req.signal, AbortSignal.timeout(90_000)])) });
  } catch (err) {
    if (!req.signal.aborted) console.error("[voice] transcribe:", (err as Error).message);
    return json({ error: "failed" }, 502);
  }
}
