// Cuts LXGW WenKai (霞鹜文楷) down to the Chinese characters the China map shows, as two small woff2 files,
// and prints the unicode-range that apps/web/src/styles/fonts.css must list for them.
//   node scripts/config/china-font-subset.mjs <LXGWWenKai-Regular.ttf> <LXGWWenKai-Medium.ttf>
// Run it again after adding a station or a basemap name with a character the map did not have before,
// and paste the printed range into both China @font-face rules; a character missing from the subset is
// drawn in the system's own Chinese font instead.
// Needs `pyftsubset` (pip install fonttools brotli); set PYFTSUBSET to its path if it is not on PATH.
// The full fonts are at https://github.com/lxgw/LxgwWenKai/releases (SIL Open Font License 1.1).
import { readFileSync } from "node:fs";
import { cutWenKaiSubset } from "./lib/font-subset.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compassLetter, insetNames, names, sheetTitle } from "./china-basemap.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const configDir = path.join(rootDir, "configs/hudson-hustle/releases/china");
const map = JSON.parse(readFileSync(path.join(configDir, "map.json"), "utf8"));
const text = [
  map.name,
  ...Object.values(map.typeLabelOverrides ?? {}),
  ...map.stations.flatMap((station) => [station.name, station.label ?? ""]),
  ...names.map((name) => name.text),
  ...insetNames.map((name) => name.text),
  sheetTitle,
  compassLetter
].join("");
cutWenKaiSubset({ rootDir, scriptName: "china-font-subset.mjs", configId: "china", text });
