// Cuts Ma Shan Zheng (马善政毛笔楷书), a brush regular script, down to the names cut in the seals on
// the Three Kingdoms tickets and the title written on its basemap, and prints the unicode-range its @font-face rule in fonts.css must list.
//   node scripts/config/people-font-subset.mjs <MaShanZheng-Regular.ttf>
//   node scripts/config/people-font-subset.mjs --range        only print the range, to check fonts.css
// Run it again after naming a new person on a ticket, paste the range into the rule, then run
// scripts/config/font-versions.mjs. A name with a character outside the subset is drawn in the map's own face.
// Needs `pyftsubset` (pip install fonttools brotli); set PYFTSUBSET to its path if it is not on PATH.
// The full font is at https://github.com/google/fonts/tree/main/ofl/mashanzheng (SIL Open Font License 1.1).
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { subsetCharacters } from "./lib/font-subset.mjs";
import { names, realmMarks, sheetSubtitle, sheetTitle } from "./sanguo-basemap.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const tickets = JSON.parse(readFileSync(path.join(rootDir, "configs/hudson-hustle/releases/sanguo/tickets.json"), "utf8"));
// The title, the three kingdoms' names and Jingzhou on the basemap are written in the same face, so their characters are cut in too; the basemap
// script reads this file when it draws the sheet.
export const peopleCharacters = subsetCharacters([...tickets.long, ...tickets.regular].map((ticket) => ticket.person ?? "").join("") + sheetTitle + sheetSubtitle + realmMarks.map((mark) => mark.text).join("") + names.filter((name) => name.brush).map((name) => name.text).join(""));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [source] = process.argv.slice(2);
  if (!source) throw new Error("usage: node scripts/config/people-font-subset.mjs <MaShanZheng-Regular.ttf>   (or --range)");
  if (source !== "--range") {
    const out = path.join(rootDir, "apps/web/public/fonts/ma-shan-zheng-people.woff2");
    execFileSync(process.env.PYFTSUBSET ?? "pyftsubset", [source, `--text=${peopleCharacters}`, "--flavor=woff2", "--layout-features=", "--no-hinting", `--output-file=${out}`]);
    console.log(`wrote ${path.relative(rootDir, out)}: ${[...peopleCharacters].length} characters, ${Math.round(statSync(out).size / 1024)} KB`);
  }
  const codes = [...peopleCharacters].map((character) => character.codePointAt(0)).sort((a, b) => a - b);
  console.log(`unicode-range: ${codes.map((code) => `U+${code.toString(16).toUpperCase()}`).join(", ")};`);
}
