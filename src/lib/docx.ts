import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  type IParagraphOptions,
  type IRunOptions,
  LevelFormat,
  Packer,
  Paragraph,
  type ParagraphChild,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import type { PhrasingContent, RootContent } from "mdast";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

/** Turns a model's Markdown document into a Word file, in the browser. Loaded only when someone downloads one. */

const HEADINGS = [
  HeadingLevel.HEADING_1,
  HeadingLevel.HEADING_2,
  HeadingLevel.HEADING_3,
  HeadingLevel.HEADING_4,
  HeadingLevel.HEADING_5,
  HeadingLevel.HEADING_6,
];
const MONO = "Courier New";
const MAX_LEVEL = 8;

type Style = Pick<IRunOptions, "bold" | "italics" | "strike" | "font" | "style">;

function runs(nodes: PhrasingContent[], style: Style = {}): ParagraphChild[] {
  return nodes.flatMap((node): ParagraphChild[] => {
    switch (node.type) {
      case "text":
        return [new TextRun({ ...style, text: node.value.replace(/\n/g, " ") })];
      case "strong":
        return runs(node.children, { ...style, bold: true });
      case "emphasis":
        return runs(node.children, { ...style, italics: true });
      case "delete":
        return runs(node.children, { ...style, strike: true });
      case "inlineCode":
        return [new TextRun({ ...style, text: node.value, font: MONO })];
      case "break":
        return [new TextRun({ break: 1 })];
      case "link":
        return /^(https?|mailto|tel):/i.test(node.url)
          ? [new ExternalHyperlink({ link: node.url, children: runs(node.children, { ...style, style: "Hyperlink" }) })]
          : runs(node.children, style);
      case "image":
        return node.alt ? [new TextRun({ ...style, text: node.alt })] : [];
      case "html":
        return /^<br\s*\/?>$/i.test(node.value) ? [new TextRun({ break: 1 })] : [];
      default:
        return "children" in node ? runs(node.children as PhrasingContent[], style) : [];
    }
  });
}

interface Context {
  /** Paragraph settings from the list or quote around a block. */
  paragraph: IParagraphOptions;
  level: number;
  /** Each numbered list counts on its own. */
  nextList: () => number;
}

function blocks(nodes: RootContent[], ctx: Context): Array<Paragraph | Table> {
  return nodes.flatMap((node): Array<Paragraph | Table> => {
    switch (node.type) {
      case "heading":
        return [new Paragraph({ heading: HEADINGS[node.depth - 1], spacing: { before: 200, after: 120 }, children: runs(node.children) })];
      case "paragraph":
        return [new Paragraph({ spacing: { after: 120 }, ...ctx.paragraph, children: runs(node.children) })];
      case "code":
        return node.value
          .split("\n")
          .map((line) => new Paragraph({ ...ctx.paragraph, children: [new TextRun({ text: line, font: MONO, size: 20 })] }));
      case "blockquote":
        return blocks(node.children, { ...ctx, paragraph: { indent: { left: 480 } } });
      case "thematicBreak":
        return [new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "BBBBBB", space: 1 } } })];
      case "list": {
        const level = Math.min(ctx.level + 1, MAX_LEVEL);
        const numbered = node.ordered ? { reference: "numbers", level, instance: ctx.nextList() } : null;
        const inside = { indent: { left: 720 * (level + 1) } };
        return node.children.flatMap((item) => {
          // Only the item's first line carries the bullet or number; the rest lines up under it.
          const [first, ...rest] = item.children;
          const mark = { spacing: { after: 60 }, ...(numbered ? { numbering: numbered } : { bullet: { level } }) };
          const box = typeof item.checked === "boolean" ? [new TextRun(item.checked ? "☑ " : "☐ ")] : [];
          const head =
            first?.type === "paragraph"
              ? [new Paragraph({ ...mark, children: [...box, ...runs(first.children)] })]
              : [new Paragraph({ ...mark, children: box }), ...(first ? blocks([first], { ...ctx, level, paragraph: inside }) : [])];
          return [...head, ...blocks(rest, { ...ctx, level, paragraph: inside })];
        });
      }
      case "table": {
        const align = (i: number) =>
          node.align?.[i] === "right" ? AlignmentType.RIGHT : node.align?.[i] === "center" ? AlignmentType.CENTER : AlignmentType.LEFT;
        const columns = Math.max(...node.children.map((row) => row.children.length));
        const rows = node.children.map(
          (row, r) =>
            new TableRow({
              tableHeader: r === 0,
              children: Array.from({ length: columns }, (_, c) => {
                const children = runs(row.children[c]?.children ?? [], r === 0 ? { bold: true } : {});
                return new TableCell({
                  margins: { top: 60, bottom: 60, left: 100, right: 100 },
                  children: [new Paragraph({ alignment: align(c), children })],
                });
              }),
            }),
        );
        // Word needs a paragraph between a table and whatever follows it. Widths are in twips: phones ignore percentages.
        const width = Math.floor(9000 / columns);
        return [
          new Table({ rows, width: { size: width * columns, type: WidthType.DXA }, columnWidths: Array.from({ length: columns }, () => width) }),
          new Paragraph({}),
        ];
      }
      default:
        return [];
    }
  });
}

export async function markdownToDocx(markdown: string): Promise<Blob> {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(markdown);
  let lists = 0;
  const children = blocks(tree.children, { paragraph: {}, level: -1, nextList: () => ++lists });
  const document = new Document({
    styles: { default: { document: { run: { font: "Arial", size: 22 } } } },
    numbering: {
      config: [
        {
          reference: "numbers",
          levels: Array.from({ length: MAX_LEVEL + 1 }, (_, level) => ({
            level,
            format: LevelFormat.DECIMAL,
            text: `%${level + 1}.`,
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720 * (level + 1), hanging: 360 } } },
          })),
        },
      ],
    },
    sections: [{ children }],
  });
  return Packer.toBlob(document);
}
