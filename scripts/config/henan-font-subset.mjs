// Cuts LXGW WenKai (霞鹜文楷) down to the Chinese characters the Henan map shows, as two small woff2 files,
// and prints the unicode-range that apps/web/src/styles/fonts.css must list for them.
//   node scripts/config/henan-font-subset.mjs <LXGWWenKai-Regular.ttf> <LXGWWenKai-Medium.ttf>
// Run it again after adding a station or a basemap name with a character the map did not have before,
// and paste the printed range into both of its @font-face rules; a character missing from the subset is
// drawn in the system's own Chinese font instead.
// Needs `pyftsubset` (pip install fonttools brotli); set PYFTSUBSET to its path if it is not on PATH.
// The full fonts are at https://github.com/lxgw/LxgwWenKai/releases (SIL Open Font License 1.1).
import { readFileSync } from "node:fs";
import { cutWenKaiSubset } from "./lib/font-subset.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { names } from "./henan-basemap.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const configDir = path.join(rootDir, "configs/hudson-hustle/releases/henan");
const map = JSON.parse(readFileSync(path.join(configDir, "map.json"), "utf8"));
const text = [
  map.name,
  ...Object.values(map.typeLabelOverrides ?? {}),
  ...map.stations.flatMap((station) => [station.name, station.label ?? ""]),
  ...names.map((name) => name.text),
  "河南大河中原北" // the basemap's title and compass
].join("");
cutWenKaiSubset({ rootDir, scriptName: "henan-font-subset.mjs", configId: "henan", text });
