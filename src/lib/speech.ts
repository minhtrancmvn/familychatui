import type { RootContent } from "mdast";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

import { SPEECH_CHARS } from "./config";
import { plainText } from "./slides";

/** Turns a reply into short pieces to read aloud. Code and files are left out. */

function lines(nodes: RootContent[]): string[] {
  return nodes.flatMap((node): string[] => {
    switch (node.type) {
      case "code":
      case "html":
      case "definition":
        return [];
      case "list":
      case "listItem":
      case "blockquote":
        return lines(node.children);
      case "table":
        return node.children.map((row) => row.children.map(plainText).join(", "));
      default:
        return [plainText(node)];
    }
  });
}

function tidy(text: string): string {
  return text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\\[()[\]]|\$\$/g, " ")
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Cuts a text that is too long at the last comma or space that fits. */
function cut(text: string): string[] {
  const out: string[] = [];
  let rest = text;
  while (rest.length > SPEECH_CHARS) {
    const head = rest.slice(0, SPEECH_CHARS);
    const comma = Math.max(head.lastIndexOf(", "), head.lastIndexOf("; "), head.lastIndexOf(": "));
    const at = comma > SPEECH_CHARS / 3 ? comma + 1 : head.lastIndexOf(" ") > 0 ? head.lastIndexOf(" ") : SPEECH_CHARS;
    out.push(rest.slice(0, at).trim());
    rest = rest.slice(at).trim();
  }
  return rest ? [...out, rest] : out;
}

export function speechPieces(markdown: string): string[] {
  const { children } = unified().use(remarkParse).use(remarkGfm).parse(markdown);
  const sentences = lines(children)
    .map(tidy)
    // Something to say: a letter or a digit.
    .filter((line) => /[\p{L}\p{N}]/u.test(line))
    // A heading or list item without a full stop still gets a pause.
    .map((line) => (/[.!?…:;,]$/.test(line) ? line : `${line}.`))
    .flatMap((line) => line.split(/(?<=[.!?…])\s+/))
    .flatMap(cut);
  const pieces: string[] = [];
  for (const sentence of sentences) {
    const last = pieces.at(-1);
    // The first piece stays short, so the voice starts sooner.
    if (last !== undefined && pieces.length > 1 && last.length + sentence.length < SPEECH_CHARS) pieces[pieces.length - 1] = `${last} ${sentence}`;
    else pieces.push(sentence);
  }
  return pieces;
}

/** Letters only Vietnamese uses; French and others share é, à and ô. */
export const isVietnamese = (text: string) => /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(text.normalize("NFC"));
