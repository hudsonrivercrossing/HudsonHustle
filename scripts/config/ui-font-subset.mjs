// Cuts LXGW WenKai (霞鹜文楷) down to what the Chinese interface shows, outside the map names each map
// already has its own subset for: headings in the Medium weight, reading text in the Regular, and the
// characters only stories use in a third file that is fetched once a story is on screen.
//   node scripts/config/ui-font-subset.mjs <LXGWWenKai-Regular.ttf> <LXGWWenKai-Medium.ttf>
//   node scripts/config/ui-font-subset.mjs --range        only print the ranges, to check fonts.css
// Run it after changing Chinese copy, bot names, place names or stories; a test fails until you do.
// Then run scripts/config/font-versions.mjs, so browsers that kept the old files fetch the new ones.
// Needs `pyftsubset` (pip install fonttools brotli); set PYFTSUBSET to its path if it is not on PATH.
// The full fonts are at https://github.com/lxgw/LxgwWenKai/releases (SIL Open Font License 1.1).
import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { uiCharacters, unicodeRange } from "./lib/ui-characters.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const { interface: ui, stories } = uiCharacters(rootDir);
const args = process.argv.slice(2);

if (args[0] !== "--range") {
  const [regular, medium] = args;
  if (!regular || !medium) {
    throw new Error("usage: node scripts/config/ui-font-subset.mjs <LXGWWenKai-Regular.ttf> <LXGWWenKai-Medium.ttf>   (or --range)");
  }
  for (const [source, name, text] of [
    [regular, "ui-regular", ui],
    [medium, "ui-medium", ui],
    [regular, "ui-stories", stories]
  ]) {
    const out = path.join(rootDir, `apps/web/public/fonts/lxgw-wenkai-${name}.woff2`);
    execFileSync(process.env.PYFTSUBSET ?? "pyftsubset", [source, `--text=${text}`, "--flavor=woff2", "--layout-features=", "--no-hinting", `--output-file=${out}`]);
    console.log(`wrote ${path.relative(rootDir, out)}: ${[...text].length} characters, ${Math.round(statSync(out).size / 1024)} KB`);
  }
}

console.log(`interface unicode-range: ${unicodeRange(ui)};`);
console.log(`stories unicode-range: ${unicodeRange(stories)};`);
