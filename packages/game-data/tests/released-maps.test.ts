import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MAP_LANGUAGES, botNameConfigIds, hudsonHustleConfigRegistry, hudsonHustleCurrentPointer, hudsonHustleReleasedConfigs } from "../src";

// What a new map needs outside its own folder. Each of these used to fail quietly (an English bot
// name, no basemap, the system's font) when a step was forgotten; here each one fails a test.

const rootDir = path.resolve(__dirname, "../../..");
const releasesDir = path.join(rootDir, "configs/hudson-hustle/releases");
const publicDir = path.join(rootDir, "apps/web/public");
const fontsCss = readFileSync(path.join(rootDir, "apps/web/src/styles/fonts.css"), "utf8");

/** The characters a map's own font subset has to hold: Chinese characters and kana, as the subset scripts pick them. */
const SUBSET_CHARACTER = /[⺀-鿿]/;

interface FontFace {
  file: string;
  /** Inclusive ranges of code points, from the rule's unicode-range. */
  ranges: Array<[number, number]>;
}

/** Every @font-face rule in fonts.css that names a file and a unicode-range. */
function fontFaces(css: string): FontFace[] {
  return [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].flatMap((rule) => {
    const file = /url\("([^"?]+)(?:\?[^"]*)?"\)/.exec(rule[1])?.[1];
    const list = /unicode-range:\s*([^;]+);/.exec(rule[1])?.[1];
    if (!file || !list) {
      return [];
    }
    const ranges = list.split(",").map((part): [number, number] => {
      const [from, to] = part.trim().replace(/^U\+/i, "").split("-");
      return [Number.parseInt(from, 16), Number.parseInt(to ?? from, 16)];
    });
    return [{ file, ranges }];
  });
}

const faces = fontFaces(fontsCss);

describe("the config registry", () => {
  const releaseDirs = readdirSync(releasesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  it("registers every folder under releases; run `pnpm config:registry` after adding one", () => {
    const registered = Object.values(hudsonHustleConfigRegistry)
      .filter((bundle) => bundle.mode === "release")
      .map((bundle) => bundle.configId)
      .sort();
    expect(registered).toEqual(releaseDirs);
  });

  it("registers a draft only while it is the active config", () => {
    const drafts = Object.values(hudsonHustleConfigRegistry)
      .filter((bundle) => bundle.mode === "draft")
      .map((bundle) => bundle.configId);
    expect(drafts).toEqual(hudsonHustleCurrentPointer.mode === "draft" ? [hudsonHustleCurrentPointer.activeConfigId] : []);
  });

  it.each(releaseDirs)("release %s is registered under its folder name and says so in meta.json", (id) => {
    const bundle = hudsonHustleConfigRegistry[id];
    expect(bundle.configId).toBe(id);
    expect(bundle.configPath).toBe(`configs/hudson-hustle/releases/${id}`);
    expect(bundle.meta.id).toBe(id);
  });

  it.each(releaseDirs)("release %s has the basemap file its visuals name, if they name one", (id) => {
    const href = hudsonHustleConfigRegistry[id].visuals.backdrop.image?.href;
    if (href) {
      expect(existsSync(path.join(publicDir, href)), href).toBe(true);
    }
  });
});

describe.each(hudsonHustleReleasedConfigs.map((config) => config.configId))("what released map %s needs outside its folder", (configId) => {
  const bundle = hudsonHustleConfigRegistry[configId];

  it("has bot names of its own in bot-names.ts", () => {
    expect(botNameConfigIds).toContain(configId);
  });

  it("has a basemap, and the file is in apps/web/public/basemaps", () => {
    const href = bundle.visuals.backdrop.image?.href;
    expect(href).toMatch(/^\/basemaps\//);
    expect(existsSync(path.join(publicDir, href!)), href).toBe(true);
  });

  it("is drawn in a language the code knows", () => {
    if (bundle.map.lang !== undefined) {
      expect(MAP_LANGUAGES).toContain(bundle.map.lang);
    }
  });

  it("has a font subset in fonts.css that holds every character of its station names", () => {
    if (bundle.map.lang === undefined) {
      return;
    }
    // A map's subset is the rules whose file is named after it: lxgw-wenkai-<id>-regular.woff2 and so on.
    const own = faces.filter((face) => face.file.includes(`-${configId}-`));
    expect(own.map((face) => face.file), `no @font-face in fonts.css names a file for "${configId}"`).not.toEqual([]);

    const text = bundle.map.stations.filter((station) => station.active).flatMap((station) => [station.name, station.label ?? "", station.labelSub ?? ""]).join("");
    const characters = [...new Set([...text].filter((character) => SUBSET_CHARACTER.test(character)))];
    for (const face of own) {
      expect(existsSync(path.join(publicDir, face.file)), face.file).toBe(true);
      const missing = characters.filter((character) => {
        const code = character.codePointAt(0)!;
        return !face.ranges.some(([from, to]) => code >= from && code <= to);
      });
      expect(missing, `characters of ${configId} station names outside the unicode-range of ${face.file}; cut the subset again`).toEqual([]);
    }
  });
});

describe.each(hudsonHustleReleasedConfigs.map((config) => config.configId).filter((configId) => hudsonHustleConfigRegistry[configId].map.lang?.startsWith("zh")))(
  "the family of its own that Chinese map %s is drawn in",
  (configId) => {
    it("is declared in fonts.css as \"Map Names\" and the map's id, over that map's own two files", () => {
      // The table asks for this family by name (mapFaceProps in the web app), so that only this map's files are fetched.
      const family = `Map Names ${hudsonHustleConfigRegistry[configId].map.mapId}`;
      const files = [...fontsCss.matchAll(/@font-face\s*\{([^}]*)\}/g)]
        .filter((rule) => rule[1].includes(`font-family: "${family}"`))
        .map((rule) => /url\("([^"?]+)(?:\?[^"]*)?"\)/.exec(rule[1])?.[1] ?? "");
      expect(files, `fonts.css has no @font-face for "${family}"`).toHaveLength(2);
      for (const file of files) {
        expect(file).toContain(`-${configId}-`);
        expect(existsSync(path.join(publicDir, file)), file).toBe(true);
      }
    });
  }
);

describe("the font subsets", () => {
  it("are read from fonts.css", () => {
    // If the rules were ever written another way, the checks above would pass by finding nothing.
    expect(faces.length).toBeGreaterThanOrEqual(2 * hudsonHustleReleasedConfigs.filter((config) => hudsonHustleConfigRegistry[config.configId].map.lang).length);
  });
});
