// Cuts LXGW WenKai (霞鹜文楷) down to the Chinese characters the Three Kingdoms map shows, as two small woff2 files,
// and prints the unicode-range that apps/web/src/styles/fonts.css must list for them.
//   node scripts/config/sanguo-font-subset.mjs <LXGWWenKai-Regular.ttf> <LXGWWenKai-Medium.ttf>
// Run it again after adding a station or a basemap name with a character the map did not have before,
// and paste the printed range into both of its @font-face rules; a character missing from the subset is
// drawn in the system's own Chinese font instead.
// Needs `pyftsubset` (pip install fonttools brotli); set PYFTSUBSET to its path if it is not on PATH.
// The full fonts are at https://github.com/lxgw/LxgwWenKai/releases (SIL Open Font License 1.1).
import { readFileSync } from "node:fs";
import { cutWenKaiSubset } from "./lib/font-subset.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { names, realmMarks, sheetSubtitle, sheetTitle } from "./sanguo-basemap.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const configDir = path.join(rootDir, "configs/hudson-hustle/releases/sanguo");
const map = JSON.parse(readFileSync(path.join(configDir, "map.json"), "utf8"));
const tickets = JSON.parse(readFileSync(path.join(configDir, "tickets.json"), "utf8"));
const text = [
  map.name,
  ...Object.values(map.typeLabelOverrides ?? {}),
  // The pieces and the cards; the sentences of the tunnel moment are set in the system's font, like the stories.
  ...Object.entries(map.vocabulary ?? {}).flatMap(([key, word]) => (key === "tunnelMoment" ? [] : typeof word === "string" ? [word] : Object.values(word))),
  ...map.stations.flatMap((station) => [station.name, station.label ?? ""]),
  // Whose ticket each is: the name seal on a ticket.
  ...[...tickets.long, ...tickets.regular].map((ticket) => ticket.person ?? ""),
  ...names.map((name) => name.text),
  ...realmMarks.flatMap((mark) => [mark.text, mark.sub]),
  sheetTitle,
  sheetSubtitle
].join("");
cutWenKaiSubset({ rootDir, scriptName: "sanguo-font-subset.mjs", configId: "sanguo", text });
