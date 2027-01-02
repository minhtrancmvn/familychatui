import JSZip from "jszip";
import type { PhrasingContent, RootContent, Table } from "mdast";
import pptxgen from "pptxgenjs";

import { isTitleSlide, parseSlides, plainText } from "./slides";

/** Turns a model's Markdown slides into a PowerPoint file, in the browser. Loaded only when someone downloads one. */

type Run = pptxgen.TextProps;
type Style = pptxgen.TextPropsOptions;

interface Line {
  runs: Run[];
  length: number;
  /** Options of the whole paragraph, such as its bullet. */
  style: Style;
  /** Text size compared with the slide's normal text. */
  scale: number;
}

type Part = { lines: Line[] } | { table: Table };

const FONT = "Arial";
const MONO = "Courier New";
const INK = "1F1F1F";
const ACCENT = "D04400";
// A 16:9 slide, in inches.
const LEFT = 0.7;
const WIDTH = 11.93;
const TOP = 1.55;
const BOTTOM = 7.1;
const SIZES = [24, 22, 20, 18, 16, 14, 12, 11, 10, 9, 8];

function runs(nodes: PhrasingContent[], style: Style = {}): Run[] {
  return nodes.flatMap((node): Run[] => {
    switch (node.type) {
      case "text":
        return [{ text: node.value.replace(/\n/g, " "), options: { ...style } }];
      case "strong":
        return runs(node.children, { ...style, bold: true });
      case "emphasis":
        return runs(node.children, { ...style, italic: true });
      case "delete":
        return runs(node.children, { ...style, strike: "sngStrike" });
      case "inlineCode":
        return [{ text: node.value, options: { ...style, fontFace: MONO } }];
      case "break":
        return [{ text: " ", options: { ...style } }];
      case "link":
        return /^(https?|mailto):/i.test(node.url) ? runs(node.children, { ...style, hyperlink: { url: node.url } }) : runs(node.children, style);
      case "image":
        return node.alt ? [{ text: node.alt, options: { ...style } }] : [];
      default:
        return "children" in node ? runs(node.children as PhrasingContent[], style) : [];
    }
  });
}

function line(content: Run[], style: Style = {}, scale = 1): Line {
  const filled = content.length ? content : [{ text: " ", options: {} }];
  return { runs: filled, length: filled.reduce((n, r) => n + (r.text?.length ?? 0), 0), style, scale };
}

function lines(nodes: RootContent[], level = 0): Line[] {
  return nodes.flatMap((node): Line[] => {
    switch (node.type) {
      case "heading":
        return [line(runs(node.children, { bold: true }), {}, 1.1)];
      case "paragraph":
        return [line(runs(node.children), level ? { indentLevel: level } : {})];
      case "code":
        return node.value.split("\n").map((text) => line([{ text: text || " ", options: { fontFace: MONO } }], {}, 0.8));
      case "list":
        return node.children.flatMap((item) => {
          const [first, ...rest] = item.children;
          const box = typeof item.checked === "boolean" ? [{ text: item.checked ? "☑ " : "☐ ", options: {} }] : [];
          const mark: Style = { bullet: node.ordered ? { type: "number" } : true, ...(level ? { indentLevel: level } : {}) };
          const head = first?.type === "paragraph" ? runs(first.children) : [];
          return [line([...box, ...head], mark), ...lines(first?.type === "paragraph" ? rest : item.children, level + 1)];
        });
      case "table":
        // A table inside a list: its rows as text.
        return node.children.map((row) => line([{ text: row.children.map(plainText).join(" | "), options: {} }]));
      default:
        return [];
    }
  });
}

/** Text and tables in the order they come; neighbouring text shares one box. */
function partsOf(nodes: RootContent[]): Part[] {
  const parts: Part[] = [];
  for (const node of nodes) {
    if (node.type === "table") {
      parts.push({ table: node });
      continue;
    }
    const last = parts.at(-1);
    const added = lines([node]);
    if (last && "lines" in last) last.lines.push(...added);
    else if (added.length) parts.push({ lines: added });
  }
  return parts;
}

/** Rows that text of this length takes at a size (pt) in a width (inches). */
const wrapped = (length: number, size: number, width: number) => Math.max(1, Math.ceil(length / ((width * 72) / (size * 0.52))));
const columnsOf = (table: Table) => Math.max(...table.children.map((row) => row.children.length));

function heightOf(part: Part, size: number): number {
  if ("lines" in part) {
    return 0.15 + part.lines.reduce((sum, l) => sum + (wrapped(l.length, size * l.scale, WIDTH - 0.6) * size * l.scale * 1.2 + 6) / 72, 0);
  }
  const width = WIDTH / columnsOf(part.table) - 0.2;
  return part.table.children.reduce(
    (sum, row) => sum + (Math.max(...row.children.map((cell) => wrapped(plainText(cell).length, size, width))) * size * 1.2) / 72 + 0.14,
    0.15,
  );
}

function textBox(list: Line[], size: number): Run[] {
  return list.flatMap((l, n) =>
    l.runs.map((run, i) => ({
      text: run.text,
      options: {
        ...run.options,
        fontSize: Math.round(size * l.scale * 10) / 10,
        // The paragraph's own settings go on its first run, the line break on its last.
        ...(i === 0 ? l.style : {}),
        ...(i === l.runs.length - 1 && n < list.length - 1 ? { breakLine: true } : {}),
      },
    })),
  );
}

export async function markdownToPptx(markdown: string): Promise<Blob> {
  const deck = new pptxgen();
  deck.layout = "LAYOUT_WIDE";
  deck.theme = { headFontFace: FONT, bodyFontFace: FONT };
  parseSlides(markdown).forEach((slide, index) => {
    const page = deck.addSlide();
    if (slide.notes) page.addNotes(slide.notes);
    const parts = partsOf(slide.nodes);
    if (isTitleSlide(slide, index)) {
      page.addShape("rect", { x: LEFT, y: 3.95, w: 1.2, h: 0.08, fill: { color: ACCENT } });
      page.addText(slide.title, { x: LEFT, y: 1.4, w: WIDTH, h: 2.4, fontFace: FONT, fontSize: slide.title.length > 60 ? 36 : 44, bold: true, color: INK, valign: "bottom", margin: 0 });
      for (const part of parts) {
        if ("lines" in part) page.addText(textBox(part.lines, 22), { x: LEFT, y: 4.2, w: WIDTH, h: 1.8, fontFace: FONT, color: "595959", valign: "top", margin: 0 });
      }
      return;
    }
    if (slide.title) {
      page.addText(slide.title, { x: LEFT, y: 0.4, w: WIDTH, h: 1, fontFace: FONT, fontSize: slide.title.length > 50 ? 24 : 32, bold: true, color: ACCENT, valign: "middle", margin: 0 });
    }
    let y = slide.title ? TOP : 0.6;
    const room = BOTTOM - y;
    // The largest size at which everything fits.
    const size = SIZES.find((s) => parts.reduce((sum, part) => sum + heightOf(part, s), 0) <= room) ?? SIZES.at(-1)!;
    for (const part of parts) {
      const h = heightOf(part, size);
      if ("lines" in part) {
        page.addText(textBox(part.lines, size), { x: LEFT, y, w: WIDTH, h, fontFace: FONT, color: INK, valign: "top", paraSpaceAfter: 6, margin: 0 });
      } else {
        const columns = columnsOf(part.table);
        const rows = part.table.children.map((row, r) =>
          Array.from({ length: columns }, (_, c) => ({
            text: runs(row.children[c]?.children ?? [], r === 0 ? { bold: true } : {}) as pptxgen.TableCell[],
            options: {
              align: part.table.align?.[c] ?? ("left" as const),
              ...(r === 0 ? { fill: { color: "F3EDE9" } } : {}),
            },
          })),
        );
        page.addTable(rows, {
          x: LEFT,
          y,
          w: WIDTH,
          colW: Array.from({ length: columns }, () => WIDTH / columns),
          fontFace: FONT,
          fontSize: size,
          color: INK,
          valign: "middle",
          margin: [0.05, 0.1, 0.05, 0.1],
          border: { type: "solid", pt: 0.75, color: "BFBFBF" },
        });
      }
      y += h;
    }
  });
  return repaired((await deck.write({ outputType: "arraybuffer" })) as ArrayBuffer);
}

/**
 * PptxGenJS repeats the paragraph's settings before every piece of text in it. Only the first may be there: the
 * repeats are invalid and switch the bullet off again.
 */
async function repaired(file: ArrayBuffer): Promise<Blob> {
  const zip = await JSZip.loadAsync(file);
  for (const entry of zip.file(/^ppt\/slides\/slide\d+\.xml$/)) {
    const xml = await entry.async("string");
    zip.file(entry.name, xml.replace(/<\/a:r><a:pPr\b(?:[^>]*\/>|[\s\S]*?<\/a:pPr>)/g, "</a:r>"));
  }
  return zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  });
}
