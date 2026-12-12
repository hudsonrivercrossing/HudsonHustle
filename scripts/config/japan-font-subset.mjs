// Cuts Klee One down to the Japanese characters the Japan map shows, as two small woff2 files, and
// prints the unicode-range to paste into apps/web/src/styles/fonts.css.
//   node scripts/config/japan-font-subset.mjs <KleeOne-Regular.ttf> <KleeOne-SemiBold.ttf>
// Run it again after adding a station or a basemap name with a character the map did not have before;
// a character missing from the subset is drawn in the system's own Japanese font instead.
// Needs `pyftsubset` (pip install fonttools brotli); set PYFTSUBSET to its path if it is not on PATH.
// The full fonts are at https://github.com/fontworks-fonts/Klee (SIL Open Font License 1.1).
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { names } from "./japan-basemap.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const [regular, semibold] = process.argv.slice(2);
if (!regular || !semibold) {
  throw new Error("usage: node scripts/config/japan-font-subset.mjs <KleeOne-Regular.ttf> <KleeOne-SemiBold.ttf>");
}

const map = JSON.parse(readFileSync(path.join(rootDir, "configs/hudson-hustle/releases/japan/map.json"), "utf8"));
const text = [
  map.name,
  ...Object.values(map.typeLabelOverrides ?? {}),
  ...map.stations.flatMap((station) => [station.name, station.label ?? ""]),
  ...names.map((name) => name.text),
  "日本一本列島北" // the basemap's title and compass
].join("");
// Kana, kanji and the middle dot of the map's name; Latin letters stay in the app's own families.
const characters = [...new Set([...text].filter((character) => /[぀-ヿ一-鿿]/.test(character)))].sort();

for (const [source, weight] of [[regular, "regular"], [semibold, "semibold"]]) {
  const out = path.join(rootDir, `apps/web/public/fonts/klee-one-japan-${weight}.woff2`);
  execFileSync(process.env.PYFTSUBSET ?? "pyftsubset", [source, `--text=${characters.join("")}`, "--flavor=woff2", "--layout-features=", "--no-hinting", `--output-file=${out}`]);
  console.log(`wrote ${path.relative(rootDir, out)}: ${characters.length} characters, ${Math.round(statSync(out).size / 1024)} KB`);
}

// Runs of neighbouring code points collapse to one range, so the line stays short.
const codes = characters.map((character) => character.codePointAt(0));
const ranges = [];
for (const code of codes) {
  const last = ranges.at(-1);
  if (last && code === last[1] + 1) last[1] = code;
  else ranges.push([code, code]);
}
const hex = (code) => code.toString(16).toUpperCase();
console.log(`unicode-range: ${ranges.map(([from, to]) => (from === to ? `U+${hex(from)}` : `U+${hex(from)}-${hex(to)}`)).join(", ")};`);
