// Cuts LXGW WenKai (霞鹜文楷) down to the Chinese characters the Western Regions map shows on the board
// and in its own words for the pieces,
// as two small woff2 files, and prints the unicode-range that apps/web/src/styles/fonts.css must list.
//   node scripts/config/western-regions-font-subset.mjs <LXGWWenKai-Regular.ttf> <LXGWWenKai-Medium.ttf>
// Run it again after adding or renaming a station and paste the printed range into both Western Regions
// @font-face rules; a character missing from the subset is drawn in the system's own Chinese font.
// The names on the basemap are part of its image and need no font here. The station and route stories
// are running text and are left to the system font.
// Needs `pyftsubset` (pip install fonttools brotli); set PYFTSUBSET to its path if it is not on PATH.
// The full fonts are at https://github.com/lxgw/LxgwWenKai/releases (SIL Open Font License 1.1).
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const [regular, medium] = process.argv.slice(2);
if (!regular || !medium) {
  throw new Error("usage: node scripts/config/western-regions-font-subset.mjs <LXGWWenKai-Regular.ttf> <LXGWWenKai-Medium.ttf>");
}

const configDir = path.join(rootDir, "configs/hudson-hustle/releases/western-regions");
const map = JSON.parse(readFileSync(path.join(configDir, "map.json"), "utf8"));
const text = [
  map.name,
  ...Object.values(map.typeLabelOverrides ?? {}),
  ...map.stations.flatMap((station) => [station.name, station.label ?? "", station.labelSub ?? ""]),
  // The map's words for the pieces sit in the same lines as Latin text, so they need the face too.
  ...Object.values(map.vocabulary ?? {}).flatMap((word) => (typeof word === "string" ? [word] : Object.values(word)))
].join("");
const characters = [...new Set([...text].filter((character) => /[⺀-鿿]/.test(character)))].sort().join("");

for (const [source, weight] of [[regular, "regular"], [medium, "medium"]]) {
  const out = path.join(rootDir, `apps/web/public/fonts/lxgw-wenkai-western-regions-${weight}.woff2`);
  execFileSync(process.env.PYFTSUBSET ?? "pyftsubset", [source, `--text=${characters}·`, "--flavor=woff2", "--layout-features=", "--no-hinting", `--output-file=${out}`]);
  console.log(`wrote ${path.relative(rootDir, out)}: ${[...characters].length} characters, ${Math.round(statSync(out).size / 1024)} KB`);
}

const codes = [0xb7, ...[...characters].map((character) => character.codePointAt(0))].sort((a, b) => a - b);
console.log(`unicode-range: ${codes.map((code) => `U+${code.toString(16).toUpperCase()}`).join(", ")};`);
