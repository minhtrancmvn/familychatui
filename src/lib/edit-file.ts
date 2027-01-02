import type { Nodes } from "mdast";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

import { type ReplyFile, replyFile } from "./files";

function find(node: Nodes, file: ReplyFile): Nodes | null {
  if (node.type === "code") {
    // The file's text ends with the line break before the closing fence, which the parsed value leaves out.
    const here = replyFile(node.lang ?? undefined, node.meta ?? undefined, `${node.value}\n`);
    return here?.name === file.name && here.text.trimEnd() === file.text.trimEnd() ? node : null;
  }
  if ("children" in node) {
    for (const child of node.children) {
      const found = find(child, file);
      if (found) return found;
    }
  }
  return null;
}

/** The reply with this file's text replaced, or null if the file isn't in it. */
export function replaceFile(reply: string, file: ReplyFile, text: string): string | null {
  const node = find(unified().use(remarkParse).use(remarkGfm).parse(reply), file);
  if (!node?.position) return null;
  const { start, end } = node.position;
  const opening = /^(`{3,}|~{3,})(.*)/.exec(reply.slice(start.offset, end.offset));
  if (!opening) return null;
  // The fence must be longer than any run of the same character in the file.
  const mark = opening[1][0];
  const longest = Math.max(0, ...Array.from(text.matchAll(mark === "`" ? /`+/g : /~+/g), (m) => m[0].length));
  const fence = mark.repeat(Math.max(opening[1].length, longest + 1));
  // A block inside a list item is indented to match it.
  const indent = " ".repeat(start.column - 1);
  const block = [fence + opening[2].trimEnd(), ...text.replace(/\r\n?/g, "\n").replace(/\n+$/, "").split("\n"), fence];
  return reply.slice(0, start.offset) + block.map((l, i) => (i && l ? indent + l : l)).join("\n") + reply.slice(end.offset);
}
