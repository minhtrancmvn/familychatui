// Copies what the design in design/ shares with the app, so its screens show the app's real words, models and icons:
//   src/lib/i18n.ts + src/lib/models.ts + package.json  ->  design/data/app.json
//   the lucide icons the design uses                     ->  design/data/icons.json
// Run it after changing UI text or the model catalog: node scripts/design-sync.mjs  (Node 22.18+ or 24, for .ts imports)
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const write = (path, data) => writeFileSync(new URL(path, root), JSON.stringify(data, null, 1) + "\n");

// i18n.ts also imports the store, so only its two dictionaries are evaluated.
const source = read("src/lib/i18n.ts");
const dictionary = (start) => {
  const from = source.indexOf(start);
  const end = source.indexOf("\n};", from);
  if (from < 0 || end < 0) throw new Error(`design-sync: "${start}" not found in src/lib/i18n.ts`);
  return new Function(`return ({${source.slice(from + start.length, end)}\n})`)();
};
const en = dictionary("const en = {");
const vi = dictionary("const vi: Dict = {");

const { MODELS, DEFAULT_MODEL_ID, DEFAULT_HIDDEN_MODEL_IDS } = await import(new URL("src/lib/models.ts", root));
const { version } = JSON.parse(read("package.json"));
write("design/data/app.json", { version, defaultModelId: DEFAULT_MODEL_ID, hiddenModelIds: DEFAULT_HIDDEN_MODEL_IDS, models: MODELS, copy: { en, vi } });

const ICONS = `menu panel-left-open panel-left-close x sparkles check compass globe search eye eye-off lock pencil plus delete
  grip-vertical ellipsis pin pin-off settings trash-2 chevron-down chevron-left chevron-right paperclip arrow-up arrow-down mic
  square clock file-text loader-circle square-pen share-2 copy refresh-cw volume-2 download image triangle-alert code box
  file-spreadsheet presentation`.split(/\s+/);
const icons = {};
for (const name of ICONS) {
  let file = `node_modules/lucide-react/dist/esm/icons/${name}.mjs`;
  // A renamed icon's old file only re-exports the new one.
  const renamed = read(file).match(/export \{ default \} from '\.\/(.+?)'/)?.[1];
  if (renamed) file = `node_modules/lucide-react/dist/esm/icons/${renamed}`;
  const { __iconData } = await import(new URL(file, root));
  icons[name] = __iconData.node.map(([tag, { key: _key, ...attributes }]) => [tag, attributes]);
}
write("design/data/icons.json", icons);
console.log(`design-sync: ${Object.keys(en).length} texts, ${MODELS.length} models, ${ICONS.length} icons, version ${version}`);
