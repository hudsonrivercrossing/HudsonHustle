// Cuts LXGW WenKai down to the characters one Chinese map shows. Shared by the `<map>-font-subset.mjs`
// scripts, which each say what text their map draws.
import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import path from "node:path";

/** The Chinese characters in `text`, once each, in order. */
export function subsetCharacters(text) {
  return [...new Set([...text].filter((character) => /[⺀-鿿]/.test(character)))].sort().join("");
}

/** The `unicode-range` for those characters and the middle dot of a map's name. */
export function unicodeRange(characters) {
  const codes = [0xb7, ...[...characters].map((character) => character.codePointAt(0))].sort((a, b) => a - b);
  return codes.map((code) => `U+${code.toString(16).toUpperCase()}`).join(", ");
}

/**
 * Writes `lxgw-wenkai-<configId>-regular.woff2` and `-medium.woff2` holding `text`'s characters, and
 * prints the unicode-range that both of the map's @font-face rules in fonts.css must list.
 * With `--range` in place of the two font files it only prints the range, so the rules can be
 * checked without the full fonts.
 */
export function cutWenKaiSubset({ rootDir, scriptName, configId, text }) {
  const characters = subsetCharacters(text);
  const args = process.argv.slice(2);
  if (args[0] !== "--range") {
    const [regular, medium] = args;
    if (!regular || !medium) {
      throw new Error(`usage: node scripts/config/${scriptName} <LXGWWenKai-Regular.ttf> <LXGWWenKai-Medium.ttf>   (or --range)`);
    }
    for (const [source, weight] of [[regular, "regular"], [medium, "medium"]]) {
      const out = path.join(rootDir, `apps/web/public/fonts/lxgw-wenkai-${configId}-${weight}.woff2`);
      execFileSync(process.env.PYFTSUBSET ?? "pyftsubset", [source, `--text=${characters}·`, "--flavor=woff2", "--layout-features=", "--no-hinting", `--output-file=${out}`]);
      console.log(`wrote ${path.relative(rootDir, out)}: ${[...characters].length} characters, ${Math.round(statSync(out).size / 1024)} KB`);
    }
  }
  // The exact characters, so these files are only fetched for, and only used on, text they can draw.
  console.log(`unicode-range: ${unicodeRange(characters)};`);
}
