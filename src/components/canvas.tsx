"use client";

import clsx from "clsx";
import { Box, Code, Download, FileSpreadsheet, FileText, Globe, X } from "lucide-react";
import dynamic from "next/dynamic";
import { createContext, type ReactNode, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { CopyButton, Markdown } from "@/components/markdown";
import { IconButton, PRESS, Segmented } from "@/components/ui";
import { track } from "@/lib/analytics";
import { downloadFile, type FileKind, frameDocument, parseTable, type ReplyFile } from "@/lib/files";
import { useT } from "@/lib/i18n";

// three.js is large, so it loads with the first 3D model someone opens.
const ModelView = dynamic(() => import("@/components/model-view"), { ssr: false });

interface CanvasState {
  /** Where the open file is drawn: beside the chat, or over it on a phone. */
  slot: HTMLElement | null;
  openId: string | null;
  setOpenId: (id: string | null) => void;
}

const CanvasContext = createContext<CanvasState | null>(null);

/** False where files have nowhere to open, such as inside a document that is itself open in the canvas. */
export const useHasCanvas = () => useContext(CanvasContext) !== null;

/** Lays out the chat and, when a file is open, the canvas: side by side on a wide screen, else over the chat. */
export function CanvasLayout({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const state = useMemo(() => ({ slot, openId, setOpenId }), [slot, openId]);
  return (
    <CanvasContext value={state}>
      <div className="relative flex min-h-0 flex-1">
        {/* Covered by the canvas, the chat is invisible (out of reach for Tab) but keeps its scroll position. */}
        <div className={clsx("flex min-w-0 flex-1 flex-col", openId && "invisible md:lg:visible")}>{children}</div>
        <div
          ref={setSlot}
          className={clsx(
            "absolute inset-0 z-10 md:lg:static md:lg:w-1/2 md:lg:border-l md:lg:border-border",
            !openId && "hidden",
          )}
        />
      </div>
    </CanvasContext>
  );
}

const ICONS: Record<FileKind, typeof Globe> = { web: Globe, doc: FileText, table: FileSpreadsheet, model: Box, code: Code };

function useDownload(file: ReplyFile) {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const download = async () => {
    setState("busy");
    try {
      await downloadFile(file);
      track("file_download", { kind: file.kind });
      setState("idle");
    } catch (err) {
      console.error("[file] download failed:", err);
      setState("failed");
    }
  };
  return { state, download };
}

/** A file in a reply: tap to open it, or download it straight away. */
export function FileCard({ file, writing }: { file: ReplyFile; writing: boolean }) {
  const t = useT();
  const id = useId();
  const canvas = useContext(CanvasContext);
  const { state, download } = useDownload(file);
  const setOpenId = canvas?.setOpenId;
  const open = canvas?.openId === id;
  const Icon = ICONS[file.kind];

  // The reply went away (regenerated, chat closed) while its file was open.
  useEffect(() => {
    if (open) return () => setOpenId?.(null);
  }, [open, setOpenId]);

  return (
    <div className="my-3 flex w-80 max-w-full items-center rounded-xl border border-border bg-surface">
      <button
        type="button"
        aria-label={t("file.open", { name: file.name })}
        aria-expanded={open}
        onClick={() => {
          setOpenId?.(open ? null : id);
          if (!open) track("file_open", { kind: file.kind });
        }}
        className={clsx("flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-xl px-3 text-left hover:bg-surface-2", PRESS)}
      >
        <Icon className="size-5 shrink-0 text-accent-text" />
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{file.name}</span>
          <span className={clsx("block text-xs", state === "failed" ? "text-danger" : "text-muted")} role={state === "failed" ? "alert" : undefined}>
            {state === "failed" ? t("file.failed") : writing ? `${t("file.writing")}…` : t(`file.${file.kind}`)}
          </span>
        </span>
      </button>
      <IconButton
        label={t("file.download", { name: file.name })}
        disabled={writing || state === "busy"}
        onClick={download}
        className="mr-1.5"
      >
        <Download className="size-5" />
      </IconButton>
      {open && canvas?.slot && createPortal(<Canvas file={file} writing={writing} onClose={() => setOpenId?.(null)} />, canvas.slot)}
    </div>
  );
}

function Canvas({ file, writing, onClose }: { file: ReplyFile; writing: boolean; onClose: () => void }) {
  const t = useT();
  const closeRef = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<"preview" | "code" | null>(null);
  const { state, download } = useDownload(file);
  // A half-written page would reload on every word, and half a 3D script can't run: both show as code until finished.
  const live = writing && (file.kind === "web" || file.kind === "model");
  const view = file.kind === "code" || live ? "code" : (picked ?? "preview");

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.querySelector("button")?.focus();
    return () => before?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // A dialog, menu or lightbox on top closes first.
      if (e.key === "Escape" && !document.querySelector('[role="dialog"], [role="menu"]')) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <section aria-label={file.name} className="flex h-full flex-col bg-bg">
      <header className="flex h-14 shrink-0 items-center gap-1 border-b border-border px-2">
        <h2 className="min-w-0 flex-1 truncate px-2 text-sm font-semibold">{file.name}</h2>
        <IconButton label={t("file.download", { name: file.name })} disabled={writing || state === "busy"} onClick={download}>
          <Download className="size-5" />
        </IconButton>
        <div ref={closeRef} className="contents">
          <IconButton label={t("file.close")} onClick={onClose}>
            <X className="size-5" />
          </IconButton>
        </div>
      </header>
      {state === "failed" && (
        <p role="alert" className="px-4 pt-2 text-sm text-danger">
          {t("file.failed")}
        </p>
      )}
      <div className="flex shrink-0 items-center justify-between gap-2 px-3 py-2">
        {file.kind === "code" || live ? (
          <span className="px-1 text-sm text-muted">{live ? `${t("file.writing")}…` : t("file.code")}</span>
        ) : (
          <Segmented
            label={t("file.view")}
            value={view}
            options={[
              { value: "preview", label: t("file.preview") },
              { value: "code", label: t("file.source") },
            ]}
            onChange={setPicked}
          />
        )}
        <CopyButton text={file.text} className="h-11 text-sm text-muted hover:text-text! md:h-8" />
      </div>
      <div className="min-h-0 flex-1 pb-[env(safe-area-inset-bottom)]">
        {view === "code" ? (
          <pre className="h-full overflow-auto bg-[#0d1117] p-4 font-mono text-[13px] leading-relaxed text-[#c9d1d9]">{file.text}</pre>
        ) : file.kind === "web" ? (
          <iframe
            title={file.name}
            sandbox="allow-scripts allow-modals"
            referrerPolicy="no-referrer"
            srcDoc={frameDocument(file)}
            className="size-full border-0 bg-white"
          />
        ) : file.kind === "table" ? (
          <TableView file={file} />
        ) : file.kind === "model" ? (
          <ModelView file={file} />
        ) : (
          <div className="h-full overflow-y-auto px-5 py-4 text-[15px]">
            <div className="mx-auto max-w-2xl">
              {/* No canvas in here: code blocks inside the document stay code blocks. */}
              <CanvasContext value={null}>
                <Markdown text={file.text} />
              </CanvasContext>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

const MAX_ROWS = 500;

function TableView({ file }: { file: ReplyFile }) {
  const t = useT();
  const rows = useMemo(() => parseTable(file.text, /\.tsv$/i.test(file.name) ? "\t" : ","), [file.text, file.name]);
  const [head = [], ...body] = rows;
  const columns = Math.max(0, ...rows.map((r) => r.length));
  const cells = Array.from({ length: columns }, (_, i) => i);
  return (
    <div data-scroll-x className="h-full overflow-auto px-3 pb-3">
      <table className="border-collapse text-sm">
        <thead>
          <tr>
            {cells.map((i) => (
              <th key={i} className="sticky top-0 border border-border bg-surface-3 px-3 py-1.5 text-left font-semibold">
                {head[i]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.slice(0, MAX_ROWS).map((row, r) => (
            <tr key={r}>
              {cells.map((i) => (
                <td key={i} className="whitespace-pre-wrap border border-border px-3 py-1.5 align-top">
                  {row[i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {body.length > MAX_ROWS && <p className="py-3 text-sm text-muted">{t("file.moreRows", { count: body.length - MAX_ROWS })}</p>}
    </div>
  );
}
