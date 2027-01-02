import type { NextRequest } from "next/server";

import { SPEECH_CHARS } from "@/lib/config";
import { json, requireProfile } from "@/server/session";
import { readJson } from "@/server/validate";
import { speak } from "@/server/voice";

/** Reads a short piece of a reply aloud: { text, vietnamese } in, MP3 out. */
export async function POST(req: NextRequest) {
  const auth = requireProfile(req);
  if (auth instanceof Response) return auth;
  const { text, vietnamese } = await readJson(req);
  if (typeof text !== "string" || !text.trim() || text.length > SPEECH_CHARS) return json({ error: "bad-text" }, 400);
  try {
    const mp3 = await speak(text, vietnamese === true, AbortSignal.any([req.signal, AbortSignal.timeout(30_000)]));
    return new Response(mp3, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  } catch (err) {
    if (!req.signal.aborted) console.error("[voice] speak:", (err as Error).message);
    return json({ error: "failed" }, 502);
  }
}
