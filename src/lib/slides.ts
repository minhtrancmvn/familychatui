import type { RootContent } from "mdast";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

/** A presentation in Markdown: `---` between slides, a heading as the slide's title, quotes as speaker notes. */
export interface Slide {
  title: string;
  /** What is on the slide under the title. */
  nodes: RootContent[];
  /** The same as Markdown, for the preview. */
  body: string;
  notes: string;
}

/** The words in a piece of Markdown, without its formatting. */
export function plainText(node: RootContent): string {
  if ("value" in node) return node.value;
  if (!("children" in node)) return node.type === "break" ? " " : "";
  return (node.children as RootContent[]).map(plainText).join(node.type === "blockquote" ? "\n" : "");
}

export function parseSlides(markdown: string): Slide[] {
  const { children } = unified().use(remarkParse).use(remarkGfm).parse(markdown);
  // Without any `---`, every big heading starts a slide.
  const ruled = children.some((node) => node.type === "thematicBreak");
  const groups: RootContent[][] = [[]];
  for (const node of children) {
    if (node.type === "thematicBreak") groups.push([]);
    else if (!ruled && node.type === "heading" && node.depth <= 2) groups.push([node]);
    else groups.at(-1)!.push(node);
  }
  return groups
    .filter((group) => group.length)
    .map((group) => {
      const title = group.find((node) => node.type === "heading");
      const nodes = group.filter((node) => node !== title && node.type !== "blockquote");
      return {
        title: title ? plainText(title) : "",
        nodes,
        body: nodes.map((node) => markdown.slice(node.position?.start.offset, node.position?.end.offset)).join("\n\n"),
        notes: group
          .filter((node) => node.type === "blockquote")
          .map(plainText)
          .join("\n"),
      };
    });
}

/** The opening slide: a title with at most a line or two under it. */
export function isTitleSlide(slide: Slide, index: number): boolean {
  return index === 0 && slide.title !== "" && slide.nodes.length <= 2 && slide.nodes.every((node) => node.type === "paragraph" || node.type === "heading");
}
