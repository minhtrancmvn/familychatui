import { useSyncExternalStore } from "react";

import { errorFrom } from "./api";

/** Reads one reply at a time aloud, outside React. */

export interface Reading {
  messageId: string;
  state: "loading" | "playing" | "failed";
}

// A moment of silence. Phones only allow sound that starts in the tap itself; after this, the same player may go on.
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

let reading: Reading | null = null;
let controller: AbortController | null = null;
let player: HTMLAudioElement | null = null;
const listeners = new Set<() => void>();

function set(next: Reading | null) {
  reading = next;
  listeners.forEach((l) => l());
}

export function useReading(): Reading | null {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => reading,
    () => null,
  );
}

async function fetchPiece(text: string, vietnamese: boolean, signal: AbortSignal): Promise<Blob> {
  const res = await fetch("/api/voice/speak", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, vietnamese }),
    signal,
  });
  if (!res.ok) throw await errorFrom(res);
  return res.blob();
}

function play(audio: HTMLAudioElement, blob: Blob, signal: AbortSignal): Promise<void> {
  const url = URL.createObjectURL(blob);
  return new Promise<void>((resolve, reject) => {
    signal.addEventListener("abort", () => resolve(), { once: true });
    audio.onended = () => resolve();
    audio.onerror = () => reject(new Error("The sound couldn't be played"));
    audio.src = url;
    audio.play().catch((err: unknown) => (signal.aborted ? resolve() : reject(err)));
  }).finally(() => URL.revokeObjectURL(url));
}

/** Stops the reading, or only that of one message. */
export function stopReading(messageId?: string): void {
  if (!reading || (messageId && reading.messageId !== messageId)) return;
  controller?.abort();
  player?.pause();
  set(null);
}

/** Call from a tap. */
export async function readAloud(messageId: string, markdown: string): Promise<void> {
  stopReading();
  const mine = new AbortController();
  controller = mine;
  const { signal } = mine;
  const audio = (player ??= new Audio());
  audio.onended = null;
  audio.onerror = null;
  audio.src = SILENCE;
  audio.play().catch(() => undefined);
  set({ messageId, state: "loading" });
  try {
    const { isVietnamese, speechPieces } = await import("./speech");
    const pieces = speechPieces(markdown);
    const vietnamese = isVietnamese(markdown);
    const load = (i: number) => {
      const piece = i < pieces.length ? fetchPiece(pieces[i], vietnamese, signal) : null;
      // Awaited later; without this, a failure before then counts as unhandled.
      piece?.catch(() => undefined);
      return piece;
    };
    let next = load(0);
    for (let i = 0; next; i++) {
      const blob: Blob = await next;
      if (signal.aborted) return;
      // The following piece loads while this one plays, so there is no gap.
      next = load(i + 1);
      set({ messageId, state: "playing" });
      await play(audio, blob, signal);
      if (signal.aborted) return;
    }
    set(null);
  } catch (err) {
    if (signal.aborted) return;
    console.error("[voice] read aloud failed:", err);
    set({ messageId, state: "failed" });
  }
}
