"use client";

import clsx from "clsx";
import { ChevronDown, Download, FileText, Globe, ImageIcon, RefreshCw, Share2, Square, Volume2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { ModelAvatar } from "@/components/avatars";
import { Lightbox } from "@/components/lightbox";
import { ReplyContext } from "@/components/canvas";
import { CopyButton, Markdown } from "@/components/markdown";
import { ModelMenu } from "@/components/model-menu";
import { Popover } from "@/components/popover";
import { ShareDialog } from "@/components/share-dialog";
import { track } from "@/lib/analytics";
import { getModel } from "@/lib/models";
import { useT } from "@/lib/i18n";
import { readAloud, stopReading, useReading } from "@/lib/read-aloud";
import { regenerate } from "@/lib/runner";
import type { Attachment, Message } from "@/lib/types";
import { formatBytes } from "@/lib/util";

function TypingDots() {
  const t = useT();
  return (
    <span className="inline-flex h-6 items-center gap-1" role="status" aria-label={t("msg.thinking")}>
      {[0, 150, 300].map((delay) => (
        <span key={delay} className="typing-dot size-1.5 rounded-full bg-muted" style={{ animationDelay: `${delay}ms` }} />
      ))}
    </span>
  );
}

function Searching() {
  const t = useT();
  return (
    <span role="status" className="inline-flex h-6 items-center gap-2 text-sm text-muted">
      <Globe className="size-4 animate-pulse" />
      {t("search.searching")}…
    </span>
  );
}

/** While an image model works (about 10 to 20 seconds): a placeholder the size of a small picture. */
function Drawing() {
  const t = useT();
  return (
    <div
      role="status"
      className="flex aspect-square w-60 max-w-full flex-col items-center justify-center gap-2 rounded-2xl bg-surface-2 text-sm text-muted motion-safe:animate-pulse"
    >
      <ImageIcon className="size-6" />
      {t("msg.drawing")}…
    </div>
  );
}

function pictureUrl(picture: Pick<Attachment, "id">): string {
  return `/api/attachments/${picture.id}`;
}

/** Pictures an image model made. Tapping one opens it full size; long-press on a phone saves it. */
function Pictures({ pictures, model }: { pictures: Attachment[]; model: { id: string; name: string } }) {
  const t = useT();
  return (
    <div className="flex flex-col items-start gap-2">
      {pictures.map((picture) => (
        <a
          key={picture.id}
          href={pictureUrl(picture)}
          target="_blank"
          rel="noopener"
          aria-label={t("msg.openPicture")}
          onClick={() => track("picture_open", { model: model.id })}
          className="inline-block max-w-full overflow-hidden rounded-2xl border border-border bg-surface-2 transition-transform active:scale-[0.99] sm:max-w-md"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- private picture behind the session cookie, not a static asset for the optimizer */}
          <img
            src={pictureUrl(picture)}
            alt={t("msg.picture", { model: model.name })}
            className="block h-auto max-h-[70vh] w-auto max-w-full"
            decoding="async"
          />
        </a>
      ))}
    </div>
  );
}

function SourceList({ message }: { message: Message }) {
  const t = useT();
  if (!message.sources?.length) return null;
  return (
    <div className="mt-2">
      <div className="mb-1 text-xs font-medium text-muted">{t("search.sources")}</div>
      <ul className="flex flex-wrap gap-1.5">
        {message.sources.map((s, i) => (
          <li key={s.url}>
            <a
              href={s.url}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-9 max-w-64 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs hover:bg-surface-2"
            >
              <span className="font-medium text-muted">{i + 1}</span>
              <span className="truncate">{s.title}</span>
              <span className="shrink-0 text-muted">{new URL(s.url).hostname}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Photos the person sent, as thumbnails. Tapping one opens it in a lightbox (the downscaled copy the model saw);
 * Ctrl/Cmd-click or a middle click still opens it in a new tab.
 */
function SentPhotos({ photos }: { photos: Attachment[] }) {
  const t = useT();
  const [open, setOpen] = useState<number | null>(null);
  if (!photos.length) return null;
  const shown = photos.map((photo) => ({ id: photo.id, name: photo.name, src: photo.preview ?? pictureUrl(photo) }));
  return (
    <>
      <ul className="flex max-w-[85%] flex-wrap justify-end gap-1.5">
        {shown.map((photo, i) => (
          <li key={photo.id}>
            <a
              href={pictureUrl(photo)}
              target="_blank"
              rel="noopener"
              aria-label={t("msg.openPhoto", { name: photo.name })}
              aria-haspopup="dialog"
              onClick={(e) => {
                if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                setOpen(i);
              }}
              className="block overflow-hidden rounded-2xl border border-border bg-surface-2 transition-transform active:scale-[0.98]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- private photo behind the session cookie, not a static asset for the optimizer */}
              <img
                src={photo.src}
                alt={photo.name}
                className="block h-40 w-auto min-w-16 max-w-[min(16rem,70vw)] object-cover"
                decoding="async"
              />
            </a>
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox photos={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}

function AttachmentChips({ files }: { files: Attachment[] }) {
  if (!files.length) return null;
  return (
    <ul className="flex flex-wrap justify-end gap-1.5">
      {files.map((a) => (
        <li key={a.id} className="flex max-w-56 items-center gap-2 rounded-xl border border-border bg-surface px-2.5 py-1.5 text-xs">
          <FileText className="size-4 shrink-0 text-muted" />
          <span className="truncate font-medium">{a.name}</span>
          <span className="shrink-0 text-muted">{formatBytes(a.size)}</span>
        </li>
      ))}
    </ul>
  );
}

const actionClass =
  "inline-flex h-11 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted transition-[color,background-color,transform] hover:bg-surface-2 hover:text-text active:scale-[0.97] md:h-8 md:px-2";

export function ChatMessage({ chatId, message, isLatest }: { chatId: string; message: Message; isLatest: boolean }) {
  const t = useT();
  const [retryOpen, setRetryOpen] = useState(false);
  const [sharing, setSharing] = useState(false);
  const reading = useReading();
  const voice = reading?.messageId === message.id ? reading.state : null;
  // Left the chat, or the reply is being written again.
  useEffect(() => () => stopReading(message.id), [message.id, message.status]);
  const reply = useMemo(() => ({ chatId, messageId: message.id }), [chatId, message.id]);

  if (message.role === "user") {
    const attachments = message.attachments ?? [];
    return (
      <div className="flex flex-col items-end gap-1.5">
        <SentPhotos photos={attachments.filter((a) => a.kind === "image")} />
        <AttachmentChips files={attachments.filter((a) => a.kind !== "image")} />
        {message.content && (
          <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-[22px] rounded-br-md bg-bubble-user px-4 py-2.5 text-[15px] leading-6 text-bubble-user-fg">
            {message.content}
          </div>
        )}
      </div>
    );
  }

  const model = getModel(message.modelId);
  const streaming = message.status === "streaming";
  const pictures = message.attachments?.filter((a) => a.kind === "image") ?? [];

  return (
    <div className="group flex gap-3">
      <ModelAvatar model={model} size={32} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">{model.name}</span>
          {message.sources?.length && message.content ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted">
              <Globe className="size-3" />
              {t("search.searched")}
            </span>
          ) : null}
        </div>
        {pictures.length > 0 ? (
          <Pictures pictures={pictures} model={model} />
        ) : streaming && model.image ? (
          <Drawing />
        ) : (
          <div className="inline-block max-w-full rounded-[22px] rounded-tl-md bg-bubble-bot px-4 py-3 text-[15px]">
            {message.content ? (
              <ReplyContext value={reply}>
                <Markdown text={message.content} streaming={streaming} />
              </ReplyContext>
            ) : streaming ? (
              message.sources ? <Searching /> : <TypingDots />
            ) : (
              <span className="text-muted">{t("msg.empty")}</span>
            )}
          </div>
        )}
        {message.content && <SourceList message={message} />}
        {message.status === "stopped" && <div className="mt-1 text-xs text-muted">{t("msg.stopped")}</div>}
        {message.status === "error" && (
          <div className="mt-1 text-xs text-danger">
            {t("msg.error")}
            {message.error && <span className="mt-0.5 block break-words text-muted">{message.error}</span>}
          </div>
        )}

        {voice === "failed" && (
          <p role="alert" className="mt-1 text-xs text-danger">
            {t("msg.readFailed")}
          </p>
        )}

        {!streaming && (
          <div
            className={clsx(
              "mt-1 flex flex-wrap items-center gap-0.5",
              // Older replies show actions on hover (desktop); the latest always shows them.
              !isLatest && "md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100",
            )}
          >
            {pictures.length > 0 ? (
              pictures.map((picture) => (
                <a
                  key={picture.id}
                  href={pictureUrl(picture)}
                  download={picture.name}
                  className={actionClass}
                  onClick={() => track("picture_download", { model: model.id })}
                >
                  <Download className="size-3.5" />
                  {t("msg.download")}
                </a>
              ))
            ) : (
              <CopyButton text={message.content} className={actionClass} onCopied={() => track("reply_copy", { model: model.id })} />
            )}
            {message.content && pictures.length === 0 && (
              <button
                type="button"
                className={actionClass}
                onClick={() => {
                  if (voice === "loading" || voice === "playing") return stopReading();
                  track("read_aloud", { model: model.id });
                  void readAloud(message.id, message.content);
                }}
              >
                {voice === "loading" || voice === "playing" ? <Square className="size-3.5" fill="currentColor" /> : <Volume2 className="size-3.5" />}
                {t(voice === "loading" || voice === "playing" ? "msg.stopReading" : "msg.readAloud")}
              </button>
            )}
            {message.status === "done" && (
              <button type="button" className={actionClass} onClick={() => setSharing(true)}>
                <Share2 className="size-3.5" />
                {t("msg.share")}
              </button>
            )}
            {isLatest && (
              <>
                <button type="button" className={actionClass} onClick={() => regenerate(chatId, message.id)}>
                  <RefreshCw className="size-3.5" />
                  {t("msg.regenerate")}
                </button>
                <Popover
                  open={retryOpen}
                  onOpenChange={setRetryOpen}
                  side="top"
                  className="left-0"
                  trigger={
                    <button
                      type="button"
                      className={actionClass}
                      aria-haspopup="menu"
                      aria-expanded={retryOpen}
                      onClick={() => setRetryOpen((v) => !v)}
                    >
                      {t("msg.retryWith")}
                      <ChevronDown className="size-3.5" />
                    </button>
                  }
                >
                  <ModelMenu
                    title={t("msg.retryTitle")}
                    selectedId={message.modelId}
                    onSelect={(id) => {
                      setRetryOpen(false);
                      regenerate(chatId, message.id, id);
                    }}
                  />
                </Popover>
              </>
            )}
          </div>
        )}
      </div>
      {sharing && <ShareDialog chatId={chatId} messageId={message.id} onClose={() => setSharing(false)} />}
    </div>
  );
}
