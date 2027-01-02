import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { errorFrom } from "./api";

const MAX_SECONDS = 300;

export type VoiceProblem = "denied" | "silent" | "failed";

interface Session {
  recorder?: MediaRecorder;
  /** False once cancelled: what was recorded is thrown away. */
  keep: boolean;
  gone: AbortController;
}

const canRecord = () => typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
const never = () => () => undefined;

/** Records a spoken message and turns it into text. `supported` is false where the browser can't record. */
export function useRecorder(onText: (text: string, seconds: number) => void, onProblem: (problem: VoiceProblem) => void) {
  const supported = useSyncExternalStore(never, canRecord, () => false);
  const [state, setState] = useState<"idle" | "starting" | "recording" | "writing">("idle");
  const [seconds, setSeconds] = useState(0);
  const session = useRef<Session | null>(null);

  useEffect(() => {
    if (state !== "recording") return;
    const started = Date.now();
    const timer = setInterval(() => {
      const passed = Math.floor((Date.now() - started) / 1000);
      setSeconds(passed);
      if (passed >= MAX_SECONDS) session.current?.recorder?.stop();
    }, 250);
    return () => clearInterval(timer);
  }, [state]);

  const cancel = () => {
    const s = session.current;
    session.current = null;
    if (!s) return;
    s.keep = false;
    s.gone.abort();
    if (s.recorder?.state === "recording") s.recorder.stop();
    setState("idle");
  };

  // Left the page while recording: let go of the microphone.
  useEffect(
    () => () => {
      const s = session.current;
      session.current = null;
      if (!s) return;
      s.keep = false;
      s.gone.abort();
      if (s.recorder?.state === "recording") s.recorder.stop();
    },
    [],
  );

  const start = async () => {
    if (session.current) return;
    const s: Session = { keep: true, gone: new AbortController() };
    session.current = s;
    const fail = (problem: VoiceProblem) => {
      if (session.current !== s) return;
      session.current = null;
      setState("idle");
      onProblem(problem);
    };
    setSeconds(0);
    setState("starting");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      fail(err instanceof DOMException && err.name === "NotAllowedError" ? "denied" : "failed");
      return;
    }
    const release = () => stream.getTracks().forEach((track) => track.stop());
    if (!s.keep) {
      release();
      return;
    }
    try {
      const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 48_000 });
      s.recorder = recorder;
      const parts: Blob[] = [];
      const startedAt = Date.now();
      recorder.ondataavailable = (e) => parts.push(e.data);
      recorder.onstop = async () => {
        release();
        if (!s.keep) return;
        setState("writing");
        try {
          const type = recorder.mimeType || parts[0]?.type || "audio/mp4";
          const res = await fetch(`/api/voice/transcribe?type=${encodeURIComponent(type)}`, {
            method: "POST",
            headers: { "Content-Type": "application/octet-stream" },
            body: new Blob(parts),
            signal: s.gone.signal,
          });
          if (!res.ok) throw await errorFrom(res);
          const { text } = (await res.json()) as { text: string };
          if (!text) return fail("silent");
          if (session.current !== s) return;
          session.current = null;
          setState("idle");
          onText(text, Math.round((Date.now() - startedAt) / 1000));
        } catch (err) {
          if (s.gone.signal.aborted) return;
          console.error("[voice] transcription failed:", err);
          fail("failed");
        }
      };
      recorder.start();
      setState("recording");
    } catch (err) {
      console.error("[voice] recording failed:", err);
      release();
      fail("failed");
    }
  };

  const finish = () => {
    if (session.current?.recorder?.state === "recording") session.current.recorder.stop();
  };

  return { supported, state, seconds, start, finish, cancel };
}
