// Which Chinese characters the interface's own font has to hold. Shared by the script that cuts the
// font (scripts/config/ui-font-subset.mjs) and by the test that fails when the copy has outgrown it.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

/** Chinese characters and the full-width punctuation set beside them. Latin text stays in the Latin faces. */
const DRAWN = /[⺀-鿿　-〿＀-￯]/u;

function charactersIn(text, into) {
  for (const character of text) {
    if (DRAWN.test(character)) into.add(character);
  }
  return into;
}

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) return sourceFiles(file);
    return /\.tsx?$/.test(name) && !/\.test\./.test(name) ? [file] : [];
  });
}

/**
 * `interface`: every character of the copy, card and piece names, bot names and Chinese place
 * names. `stories`: the characters that only stories, quotes and records use, which a page needs
 * only once one of them is on screen. The two sets never share a character.
 */
export function uiCharacters(rootDir) {
  const ui = new Set();
  for (const file of sourceFiles(path.join(rootDir, "apps/web/src"))) charactersIn(readFileSync(file, "utf8"), ui);
  charactersIn(readFileSync(path.join(rootDir, "packages/game-data/src/bot-names.ts"), "utf8"), ui);

  const releases = path.join(rootDir, "configs/hudson-hustle/releases");
  const elsewhere = new Set();
  for (const id of readdirSync(releases)) {
    const mapFile = path.join(releases, id, "map.json");
    if (!existsSync(mapFile)) continue;
    const map = JSON.parse(readFileSync(mapFile, "utf8"));
    charactersIn(`${map.name ?? ""}${JSON.stringify(map.vocabulary ?? {})}${JSON.stringify(map.typeLabelOverrides ?? {})}`, ui);
    for (const station of map.stations ?? []) charactersIn(`${station.name}${station.label ?? ""}${station.labelSub ?? ""}`, ui);
    const names = path.join(releases, id, "names.json");
    if (existsSync(names)) charactersIn(readFileSync(names, "utf8"), ui);
    // Everything else the folder says: stories, quotes, records and their translations.
    for (const file of ["map.json", "tickets.json", "stories.json"]) {
      const full = path.join(releases, id, file);
      if (existsSync(full)) charactersIn(readFileSync(full, "utf8"), elsewhere);
    }
  }
  const stories = [...elsewhere].filter((character) => !ui.has(character));
  return { interface: [...ui].sort().join(""), stories: stories.sort().join("") };
}

/** A `unicode-range` value for `characters`, neighbouring code points run together. */
export function unicodeRange(characters) {
  const codes = [...new Set([...characters].map((character) => character.codePointAt(0)))].sort((a, b) => a - b);
  const runs = [];
  for (const code of codes) {
    const last = runs.at(-1);
    if (last && code === last[1] + 1) last[1] = code;
    else runs.push([code, code]);
  }
  const hex = (code) => code.toString(16).toUpperCase();
  return runs.map(([from, to]) => (from === to ? `U+${hex(from)}` : `U+${hex(from)}-${hex(to)}`)).join(", ");
}
