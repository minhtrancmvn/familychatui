"use client";

import clsx from "clsx";
import { Check, Copy } from "lucide-react";
import "katex/dist/katex.min.css";
import { type ComponentProps, createContext, useContext, useMemo, useState } from "react";
import ReactMarkdown, { type ExtraProps, type Options } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import { FileCard, useHasCanvas } from "@/components/canvas";
import { replyFile } from "@/lib/files";
import { copyText } from "@/lib/hooks";
import { useT } from "@/lib/i18n";
import { prepareMath } from "@/lib/math";

interface HastLike {
  type: string;
  value?: string;
  properties?: Record<string, unknown>;
  /** What follows the language on a code block's opening line. */
  data?: { meta?: string | null };
  children?: HastLike[];
}

function textOf(node: HastLike | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

export function CopyButton({ text, className, onCopied }: { text: string; className?: string; onCopied?: () => void }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(text)) {
          onCopied?.();
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }
      }}
      className={clsx("inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 hover:text-white", className)}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? t("copied") : t("copy")}
    </button>
  );
}

/** The reply is still being written, so its files may be incomplete. */
const StreamingContext = createContext(false);

function CodeBlock({ node, children }: ComponentProps<"pre"> & ExtraProps) {
  const code = (node as unknown as HastLike | undefined)?.children?.[0];
  const classes = code?.properties?.className;
  const lang = Array.isArray(classes)
    ? classes
        .map(String)
        .find((c) => c.startsWith("language-"))
        ?.slice("language-".length)
    : undefined;
  const hasCanvas = useHasCanvas();
  const writing = useContext(StreamingContext);
  const file = hasCanvas ? replyFile(lang, code?.data?.meta ?? undefined, textOf(code)) : null;
  if (file) return <FileCard file={file} writing={writing} />;
  return (
    <div className="my-3 overflow-hidden rounded-xl bg-[#0d1117] text-left">
      <div className="flex items-center justify-between bg-[#161b22] px-3 py-1.5 text-xs text-zinc-400">
        <span className="font-mono">{lang ?? "code"}</span>
        <CopyButton text={textOf(code)} />
      </div>
      <pre className="overflow-x-auto">{children}</pre>
    </div>
  );
}

// prepareMath turns every formula into `$$`, so single dollars are always text (prices).
const remarkPlugins: Options["remarkPlugins"] = [remarkGfm, [remarkMath, { singleDollarTextMath: false }]];
// KaTeX runs before highlight.js, which would otherwise treat math as a code block in an unknown language.
// strict: false lets `\text{}` hold Vietnamese without console warnings.
const rehypePlugins: Options["rehypePlugins"] = [[rehypeKatex, { strict: false }], rehypeHighlight];

export function Markdown({ text, streaming }: { text: string; streaming?: boolean }) {
  const source = useMemo(() => prepareMath(text), [text]);
  return (
    <StreamingContext value={streaming === true}>
      <div className={clsx("md", streaming && "streaming")}>
        <ReactMarkdown
          remarkPlugins={remarkPlugins}
          rehypePlugins={rehypePlugins}
          components={{
            pre: CodeBlock,
            a: ({ href, children }) => (
              <a href={href} target="_blank" rel="noreferrer noopener">
                {children}
              </a>
            ),
          }}
        >
          {source}
        </ReactMarkdown>
      </div>
    </StreamingContext>
  );
}
