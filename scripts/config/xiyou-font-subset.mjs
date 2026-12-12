// Cuts LXGW WenKai (霞鹜文楷) down to the Chinese characters the Journey to the West map shows, as two small woff2 files,
// and prints the unicode-range that apps/web/src/styles/fonts.css must list for them.
//   node scripts/config/xiyou-font-subset.mjs <LXGWWenKai-Regular.ttf> <LXGWWenKai-Medium.ttf>
// Run it again after adding a station or a basemap name with a character the map did not have before,
// and paste the printed range into both of its @font-face rules; a character missing from the subset is
// drawn in the system's own Chinese font instead.
// Needs `pyftsubset` (pip install fonttools brotli); set PYFTSUBSET to its path if it is not on PATH.
// The full fonts are at https://github.com/lxgw/LxgwWenKai/releases (SIL Open Font License 1.1).
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { names, sheetSubtitle, sheetTitle } from "./xiyou-basemap.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const [regular, medium] = process.argv.slice(2);
if (!regular || !medium) {
  throw new Error("usage: node scripts/config/xiyou-font-subset.mjs <LXGWWenKai-Regular.ttf> <LXGWWenKai-Medium.ttf>");
}

const configDir = path.join(rootDir, "configs/hudson-hustle/releases/xiyou");
const map = JSON.parse(readFileSync(path.join(configDir, "map.json"), "utf8"));
const text = [
  map.name,
  ...Object.values(map.typeLabelOverrides ?? {}),
  // The pieces and the cards; the sentences of the tunnel moment are set in the system's font, like the stories.
  ...Object.entries(map.vocabulary ?? {}).flatMap(([key, word]) => (key === "tunnelMoment" ? [] : typeof word === "string" ? [word] : Object.values(word))),
  ...map.stations.flatMap((station) => [station.name, station.label ?? ""]),
  ...names.map((name) => name.text),
  sheetTitle,
  sheetSubtitle
].join("");
const characters = [...new Set([...text].filter((character) => /[⺀-鿿]/.test(character)))].sort().join("");

for (const [source, weight] of [[regular, "regular"], [medium, "medium"]]) {
  const out = path.join(rootDir, `apps/web/public/fonts/lxgw-wenkai-xiyou-${weight}.woff2`);
  execFileSync(process.env.PYFTSUBSET ?? "pyftsubset", [source, `--text=${characters}·`, "--flavor=woff2", "--layout-features=", "--no-hinting", `--output-file=${out}`]);
  console.log(`wrote ${path.relative(rootDir, out)}: ${[...characters].length} characters, ${Math.round(statSync(out).size / 1024)} KB`);
}

// The exact characters, so these files are only fetched for, and only used on, text they can draw.
const codes = [0xb7, ...[...characters].map((character) => character.codePointAt(0))].sort((a, b) => a - b);
console.log(`unicode-range: ${codes.map((code) => `U+${code.toString(16).toUpperCase()}`).join(", ")};`);
