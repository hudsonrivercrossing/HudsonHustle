import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { uiCharacters } from "../../../scripts/config/lib/ui-characters.mjs";

// The Chinese interface is set in its own cut of LXGW WenKai. A character the copy uses and the cut does
// not hold would be drawn in another face in the middle of a word; these fail until the cut is redone
// with `node scripts/config/ui-font-subset.mjs`.

const rootDir = path.resolve(__dirname, "../../..");
const stylesDir = path.join(rootDir, "apps/web/src/styles");
const fontsCss = readFileSync(path.join(stylesDir, "fonts.css"), "utf8");

interface Face {
  file: string;
  weight: string;
  ranges: Array<[number, number]>;
}

function interfaceFaces(): Face[] {
  return [...fontsCss.matchAll(/@font-face\s*\{([^}]*)\}/g)]
    .filter((rule) => rule[1].includes('font-family: "LXGW WenKai UI"'))
    .map((rule) => ({
      file: /url\("([^"?]+)(?:\?[^"]*)?"\)/.exec(rule[1])![1],
      weight: /font-weight:\s*([^;]+);/.exec(rule[1])![1],
      ranges: /unicode-range:\s*([^;]+);/
        .exec(rule[1])![1]
        .split(",")
        .map((part): [number, number] => {
          const [from, to] = part.trim().replace(/^U\+/i, "").split("-");
          return [Number.parseInt(from, 16), Number.parseInt(to ?? from, 16)];
        })
    }));
}

const holds = (face: Face, character: string) => {
  const code = character.codePointAt(0)!;
  return face.ranges.some(([from, to]) => code >= from && code <= to);
};

const { interface: ui, stories } = uiCharacters(rootDir);
const faces = interfaceFaces();
const regular = faces.find((face) => face.file.endsWith("ui-regular.woff2"))!;
const medium = faces.find((face) => face.file.endsWith("ui-medium.woff2"))!;
const storyFaces = faces.filter((face) => face.file.endsWith("ui-stories.woff2"));
const storyFace = storyFaces[0];

describe("the Chinese interface's own font", () => {
  it("is three files that exist: Regular and Medium for the interface, and one for stories", () => {
    expect([...new Set(faces.map((face) => path.basename(face.file)))].sort()).toEqual(["lxgw-wenkai-ui-medium.woff2", "lxgw-wenkai-ui-regular.woff2", "lxgw-wenkai-ui-stories.woff2"]);
    for (const face of faces) expect(existsSync(path.join(rootDir, "apps/web/public", face.file)), face.file).toBe(true);
    // Medium answers for bold, so headings are never a thickened Regular.
    expect(medium.weight).toBe("600 900");
    // A browser looks for a character only among the faces of the weight range it picked, so the stories'
    // file must stand in both ranges the interface uses, with the same characters.
    expect(storyFaces.map((face) => face.weight).sort()).toEqual([regular.weight, medium.weight].sort());
    expect(storyFaces[1].ranges).toEqual(storyFaces[0].ranges);
  });

  it("holds every character of the interface's copy, in both weights", () => {
    expect(ui.length).toBeGreaterThan(500);
    const missing = [...ui].filter((character) => !holds(regular, character) || !holds(medium, character));
    expect(missing.join(""), "run node scripts/config/ui-font-subset.mjs").toBe("");
  });

  it("holds every character of the stories, in the file only stories need", () => {
    const missing = [...stories].filter((character) => !holds(storyFace, character));
    expect(missing.join(""), "run node scripts/config/ui-font-subset.mjs").toBe("");
  });

  it("keeps the stories' file to characters the interface does not already have", () => {
    // Otherwise a page with no story on it would fetch the stories' file for a character it shares.
    expect([...ui].filter((character) => holds(storyFace, character)).join("")).toBe("");
  });
});

describe("the font stacks", () => {
  function sheets(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const file = path.join(dir, name);
      return statSync(file).isDirectory() ? sheets(file) : name.endsWith(".css") ? [file] : [];
    });
  }

  it("never fall back to a system Kai or Song face", () => {
    // Chinese a WenKai face does not hold falls to the system's sans instead.
    const offenders = sheets(stylesDir).filter((file) => /Kaiti|KaiTi|STKaiti|Songti|STSong|SimSun|Noto Serif CJK SC/.test(readFileSync(file, "utf8")));
    expect(offenders.map((file) => path.relative(rootDir, file))).toEqual([]);
  });
});
