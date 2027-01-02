/**
 * Makes src/app/model-engine/letters.json: the outlines of Latin and Vietnamese letters for 3D lettering
 * (text.textSolid in worker.js). JSCAD's own font has no accents. Only needed again to change the font:
 *
 *   npm install --no-save opentype.js@2.0.2
 *   node scripts/lettering/build.mjs BeVietnamPro-Bold.ttf    (from github.com/google/fonts, ofl/bevietnampro)
 *
 * Format: { cap, letters: { "A": [advance, [x, y, x, y, ...], ...] } } in font units, curves already flattened.
 */
import { readFileSync, writeFileSync } from "node:fs";

import opentype from "opentype.js";

const STEPS = 6;
const bytes = readFileSync(process.argv[2]);
const font = opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));

const codes = [0x1a0, 0x1a1, 0x1af, 0x1b0, 0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2026, 0x20ab, 0x20ac];
for (const [from, to] of [[0x20, 0x7e], [0xa1, 0x17f], [0x1ea0, 0x1ef9]]) for (let c = from; c <= to; c++) codes.push(c);

function contours(commands) {
  const out = [];
  let points = [];
  let x = 0;
  let y = 0;
  const add = (px, py) => {
    const [rx, ry] = [Math.round(px), Math.round(py)];
    if (points.length < 2 || points.at(-2) !== rx || points.at(-1) !== ry) points.push(rx, ry);
  };
  for (const c of commands) {
    if (c.type === "Z") {
      if (points[0] === points.at(-2) && points[1] === points.at(-1)) points.length -= 2;
      // TrueType draws outlines clockwise; Manifold fills counterclockwise ones and cuts the others out.
      const turned = [];
      for (let i = points.length - 2; i >= 0; i -= 2) turned.push(points[i], points[i + 1]);
      if (turned.length >= 6) out.push(turned);
      points = [];
      continue;
    }
    for (let i = 1; i <= STEPS; i++) {
      const t = i / STEPS;
      const u = 1 - t;
      if (c.type === "Q") add(u * u * x + 2 * u * t * c.x1 + t * t * c.x, u * u * y + 2 * u * t * c.y1 + t * t * c.y);
      else if (c.type === "C") {
        add(
          u ** 3 * x + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t ** 3 * c.x,
          u ** 3 * y + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t ** 3 * c.y,
        );
      } else {
        add(c.x, c.y);
        break;
      }
    }
    [x, y] = [c.x, c.y];
  }
  return out;
}

const letters = {};
for (const code of codes) {
  const char = String.fromCodePoint(code);
  if (!font.charToGlyphIndex(char)) continue;
  const glyph = font.charToGlyph(char);
  letters[char] = [glyph.advanceWidth, ...contours(glyph.path.commands)];
}
writeFileSync(new URL("../../src/app/model-engine/letters.json", import.meta.url), JSON.stringify({ cap: font.tables.os2.sCapHeight, letters }));
console.log(`${Object.keys(letters).length} letters`);
