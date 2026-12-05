import { errorKind, track } from "./analytics";
import { api, ApiError, errorFrom } from "./api";
import { hasModel } from "./models";
import { useAppStore } from "./store";
import type { Message, OutgoingAttachment, ReplyEvent } from "./types";
import { uid } from "./util";

/**
 * Streams replies outside React, so a reply keeps arriving while the user moves around the app.
 * The server keeps writing a reply even if this connection drops; we re-attach and pick up the rest.
 */

const followers = new Map<string, AbortController>();
const MAX_RECONNECTS = 40;

function findMessage(chatId: string, messageId: string): Message | undefined {
  return useAppStore
    .getState()
    .chats.find((c) => c.id === chatId)
    ?.messages.find((m) => m.id === messageId);
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

async function readEvents(res: Response, onEvent: (event: ReplyEvent) => void): Promise<void> {
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });
    let cut: number;
    while ((cut = buffer.indexOf("\n\n")) >= 0) {
      const block = buffer.slice(0, cut);
      buffer = buffer.slice(cut + 2);
      for (const line of block.split("\n")) {
        if (!line.startsWith("data:")) continue; // ": ping" keep-alives
        try {
          onEvent(JSON.parse(line.slice(5)) as ReplyEvent);
        } catch {
          // ignore a malformed line
        }
      }
    }
  }
}

/**
 * Applies server events to the reply until it's done, re-attaching after dropped connections.
 * `kind`: who started it here. A reply this tab only re-attached to ("resume") isn't reported to
 * analytics, so a reload doesn't count it twice.
 */
async function follow(
  chatId: string,
  replyId: string,
  open: (signal: AbortSignal) => Promise<Response>,
  kind: "send" | "retry" | "resume",
) {
  followers.get(replyId)?.abort();
  const controller = new AbortController();
  followers.set(replyId, controller);

  const startedAt = performance.now();
  let firstTextAt: number | undefined;
  let reconnects = 0;
  let reported = false;
  const report = (status: string, error: string | undefined, picture = false) => {
    if (kind === "resume" || reported) return;
    reported = true;
    const message = findMessage(chatId, replyId);
    track("reply_done", {
      model: message?.modelId,
      kind,
      status,
      error_kind: errorKind(error),
      ttft_ms: firstTextAt === undefined ? undefined : Math.round(firstTextAt - startedAt),
      duration_ms: Math.round(performance.now() - startedAt),
      searched: Boolean(message?.sources?.length),
      picture,
      reconnects,
    });
  };

  const patch = (p: Partial<Omit<Message, "id">>) => {
    if (!findMessage(chatId, replyId)) {
      controller.abort(); // chat deleted while the reply was arriving
      return;
    }
    useAppStore.getState().patchMessage(chatId, replyId, p);
  };

  let finished = false;
  const onEvent = (event: ReplyEvent) => {
    switch (event.type) {
      case "snapshot":
        patch({
          content: event.content,
          // An empty list means "searching" to the message view; undefined means no search.
          sources: event.sources.length ? event.sources : event.searching ? [] : undefined,
        });
        break;
      case "searching":
        if (!findMessage(chatId, replyId)?.sources) patch({ sources: [] });
        break;
      case "delta":
        firstTextAt ??= performance.now();
        patch({ content: (findMessage(chatId, replyId)?.content ?? "") + event.text });
        break;
      case "sources":
        patch({ sources: event.sources });
        break;
      case "done": {
        const current = findMessage(chatId, replyId);
        patch({
          status: event.status,
          error: event.error,
          sources: current?.sources?.length ? current.sources : undefined,
          // Pictures an image model made (saved on the server; the browser loads them by id).
          ...(event.attachments ? { attachments: event.attachments } : {}),
        });
        finished = true;
        report(event.status, event.error, Boolean(event.attachments?.length));
        // Done, stopped or failed: the chat is free (the server lets go of it before saying so).
        sendQueued(chatId);
        break;
      }
      case "title":
        // The server named the chat after its first reply (the stream stays open briefly for this).
        useAppStore.getState().applyChatTitle(chatId, event.title);
        break;
      case "end":
        break;
    }
  };

  try {
    for (let attempt = 0; !finished && !controller.signal.aborted; attempt++) {
      try {
        const res = await open(controller.signal);
        if (!res.ok) {
          const err = await errorFrom(res);
          if (err.status === 401 || err.code === "no-profile") return;
          const error = err.code === "busy" ? "Another reply is still being written." : err.code;
          patch({ status: "error", error });
          report("error", error);
          sendQueued(chatId);
          return;
        }
        await readEvents(res, onEvent);
      } catch {
        if (controller.signal.aborted) return;
      }
      if (finished || controller.signal.aborted) return;
      if (attempt >= MAX_RECONNECTS) {
        patch({ status: "error", error: "Lost the connection to the server." });
        report("error", "Lost the connection to the server.");
        sendQueued(chatId);
        return;
      }
      reconnects += 1;
      // Dropped before the end (phone slept, signal lost): wait, then re-attach to the same reply.
      await sleep(Math.min(1000 * (attempt + 1), 5000), controller.signal);
      open = (signal) => fetch(`/api/chats/${chatId}/messages/${replyId}/stream`, { signal, cache: "no-store" });
    }
  } finally {
    if (followers.get(replyId) === controller) followers.delete(replyId);
  }
}

function post(path: string, body: unknown) {
  return (signal: AbortSignal) =>
    fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
      cache: "no-store",
    });
}

function isWriting(chatId: string): boolean {
  const chat = useAppStore.getState().chats.find((c) => c.id === chatId);
  return Boolean(chat?.messages.some((m) => m.status === "streaming"));
}

/** Sends the oldest queued message of a chat, unless a reply is still being written there. */
function sendQueued(chatId: string) {
  const state = useAppStore.getState();
  if (!state.chats.some((c) => c.id === chatId) || isWriting(chatId)) return;
  const next = state.takeQueued(chatId);
  if (next) sendMessage({ chatId, text: next.text, modelId: next.modelId, attachments: next.attachments });
}

/**
 * Sends a message. While a reply in the chat is still being written, the message waits in the chat's
 * queue instead and goes out when that reply ends (also when it is stopped or fails), one at a time.
 */
export function sendMessage(opts: { chatId: string; text: string; modelId: string; attachments: OutgoingAttachment[] }) {
  const { chatId, text, modelId, attachments } = opts;
  const state = useAppStore.getState();
  if (isWriting(chatId)) {
    state.queueMessage(chatId, { id: uid(), text, modelId, attachments });
    track("message_queue", { model: modelId });
    return;
  }
  const chat = state.chats.find((c) => c.id === chatId);
  const now = Date.now();
  const userMessageId = uid();
  const replyId = uid();
  state.addMessage(chatId, {
    id: userMessageId,
    role: "user",
    content: text,
    modelId,
    createdAt: now,
    status: "done",
    // Only name/size stay in the browser; the contents go to the server. A photo keeps its (downscaled) data
    // URL as a preview, because the server only has it once the upload finishes.
    attachments: attachments.length
      ? attachments.map(({ id, name, size, kind, data }) => ({ id, name, size, kind, ...(kind === "image" ? { preview: data } : {}) }))
      : undefined,
  });
  state.addMessage(chatId, { id: replyId, role: "assistant", content: "", modelId, createdAt: now + 1, status: "streaming" });
  const photos = attachments.filter((a) => a.kind === "image").length;
  const files = attachments.length - photos;
  track("message_send", {
    model: modelId,
    new_chat: !chat?.messages.length,
    attachment: photos && files ? "both" : photos ? "photo" : files ? "file" : "none",
    attachment_count: attachments.length,
  });
  void follow(
    chatId,
    replyId,
    post(`/api/chats/${chatId}/messages`, { userMessageId, replyId, text, modelId, attachments, title: chat?.title }),
    "send",
  );
}

/** Rewrites an assistant reply, optionally with a different model ("Retry with…"). */
export function regenerate(chatId: string, messageId: string, modelId?: string) {
  const state = useAppStore.getState();
  const message = findMessage(chatId, messageId);
  if (!message) return;
  const useModel = modelId ?? (hasModel(message.modelId) ? message.modelId : state.settings.defaultModelId);
  state.patchMessage(chatId, messageId, {
    content: "",
    status: "streaming",
    modelId: useModel,
    sources: undefined,
    error: undefined,
    attachments: undefined,
  });
  state.setChatModel(chatId, useModel);
  track("reply_retry", { model: useModel, other_model: useModel !== message.modelId });
  void follow(chatId, messageId, post(`/api/chats/${chatId}/messages/${messageId}/regenerate`, { modelId: useModel }), "retry");
}

/** Re-attaches to replies that were still being written when the chat was loaded (reload, other device). */
export function resumeStreaming(chatId: string) {
  const chat = useAppStore.getState().chats.find((c) => c.id === chatId);
  for (const m of chat?.messages ?? []) {
    if (m.status === "streaming" && !followers.has(m.id)) {
      void follow(
        chatId,
        m.id,
        (signal) => fetch(`/api/chats/${chatId}/messages/${m.id}/stream`, { signal, cache: "no-store" }),
        "resume",
      );
    }
  }
}

/** The Stop button: the server ends the reply and the stream reports it as stopped. */
export function stopReply(chatId: string, messageId: string) {
  track("reply_stop", { model: findMessage(chatId, messageId)?.modelId });
  api(`/api/chats/${chatId}/messages/${messageId}/stop`, { body: {} }).catch((err: unknown) => {
    if (!(err instanceof ApiError)) console.warn("Stop failed:", err);
  });
}
