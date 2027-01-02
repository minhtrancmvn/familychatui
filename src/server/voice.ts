import "server-only";

import { ninerouterApiKey, ninerouterBaseUrl } from "./env";

/**
 * Voice through 9router: reading aloud with Microsoft's free Edge voices, and turning a recording into text with
 * ChatGPT's transcription on the Codex accounts.
 */

// The second voice speaks English and about every other language we don't pick a voice for.
const VOICES = { vi: "edge-tts/vi-VN-HoaiMyNeural", other: "edge-tts/en-US-EmmaMultilingualNeural" };
const TRANSCRIBE_MODEL = "cx/transcribe";
const TRANSCRIBE_TRIES = 4;

async function problem(res: Response): Promise<Error> {
  return new Error(`HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
}

/** MP3 of a short text: the voice service refuses more than a few hundred characters (see SPEECH_CHARS). */
export async function speak(text: string, vietnamese: boolean, signal: AbortSignal): Promise<ArrayBuffer> {
  // 9router puts the text into XML without escaping it, so these would break the request.
  const plain = text.replace(/&/g, vietnamese ? " và " : " and ").replace(/[<>]/g, " ");
  const res = await fetch(`${ninerouterBaseUrl()}/audio/speech`, {
    method: "POST",
    headers: { Authorization: `Bearer ${ninerouterApiKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: vietnamese ? VOICES.vi : VOICES.other, input: plain }),
    signal,
  });
  if (!res.ok) throw await problem(res);
  return res.arrayBuffer();
}

/** What was said in a recording, or "" when nothing was. */
export async function transcribe(audio: Blob, name: string, signal: AbortSignal): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    const form = new FormData();
    form.set("model", TRANSCRIBE_MODEL);
    form.set("file", audio, name);
    const res = await fetch(`${ninerouterBaseUrl()}/audio/transcriptions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${ninerouterApiKey()}` },
      body: form,
      signal,
    });
    if (res.ok) return String(((await res.json()) as { text?: unknown }).text ?? "").trim();
    // "Transcription capacity reached (reset after 2s)": only a couple of recordings at a time.
    if (res.status !== 503 || attempt >= TRANSCRIBE_TRIES) throw await problem(res);
    await new Promise((resolve) => setTimeout(resolve, 2200));
  }
}
