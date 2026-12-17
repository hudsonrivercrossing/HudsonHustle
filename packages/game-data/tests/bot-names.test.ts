import { describe, expect, it } from "vitest";
import { botDifficulties } from "@hudson-hustle/game-core";
import { botName, botNameConfigIds, botNameIn, botNameTranslations, hudsonHustleReleasedConfigs } from "../src/index";

const everyConfigId = [...new Set([...botNameConfigIds, ...hudsonHustleReleasedConfigs.map((config) => config.configId), "a-map-with-no-set"])];

describe("botName", () => {
  it("gives every released map a name for each of three bots at each difficulty", () => {
    for (const configId of everyConfigId) {
      for (const difficulty of botDifficulties) {
        for (let index = 0; index < 3; index += 1) {
          const name = botName(configId, difficulty, index);
          expect(name.length, `${configId} ${difficulty} ${index}`).toBeGreaterThan(0);
          // The seat field holds 24 characters.
          expect(name.length, name).toBeLessThanOrEqual(24);
        }
      }
    }
  });

  it("never reuses a name on one map, so a name tells the difficulty", () => {
    for (const configId of everyConfigId) {
      const names = botDifficulties.flatMap((difficulty) => [0, 1, 2].map((index) => botName(configId, difficulty, index)));
      expect(new Set(names).size, configId).toBe(names.length);
    }
  });

  it("names a set only for configs that exist", () => {
    const known = new Set(hudsonHustleReleasedConfigs.map((config) => config.configId));
    // Archived New York versions keep their set so an old room still reads the same.
    const archived = ["v0.3-atlantic-hoboken", "v0.4-flushing-newark-airport"];
    expect(botNameConfigIds.filter((configId) => !known.has(configId) && !archived.includes(configId))).toEqual([]);
  });

  it("falls back to the default set on a map with no set of its own", () => {
    expect(botName("a-map-with-no-set", "easy", 0)).toBe("Don Quixote");
    expect(botName("a-map-with-no-set", "hard", 0)).toBe("Stephenson");
  });

  it("uses the map's own names where it has them", () => {
    expect(botName("xiyou", "hard", 0)).toBe("二郎神");
    expect(botName("eighty-days", "hard", 0)).toBe("Phileas Fogg");
  });

  it("still tells a fourth bot apart", () => {
    expect(botName("henan", "easy", 3)).toBe("愚公 2");
  });
});

describe("botNameIn", () => {
  it("shows a bot under the name its figure goes by in the reader's language", () => {
    expect(botNameIn("Sherlock", "zh")).toBe("福尔摩斯");
    expect(botNameIn("玄奘", "en")).toBe("Xuanzang");
    expect(botNameIn("徳川家康", "en")).toBe("Ieyasu");
    expect(botNameIn("徳川家康", "zh")).toBe("德川家康");
  });

  it("leaves a name as it is in its own language, and a person's name always", () => {
    expect(botNameIn("Sherlock", "en")).toBe("Sherlock");
    expect(botNameIn("玄奘", "zh")).toBe("玄奘");
    expect(botNameIn("Ada", "zh")).toBe("Ada");
  });

  it("translates only names that some set uses, each short enough for a seat", () => {
    const used = new Set(everyConfigId.flatMap((configId) => botDifficulties.flatMap((difficulty) => [0, 1, 2].map((index) => botName(configId, difficulty, index)))));
    expect(Object.keys(botNameTranslations).filter((name) => !used.has(name))).toEqual([]);
    for (const [name, byLanguage] of Object.entries(botNameTranslations)) {
      for (const shown of Object.values(byLanguage)) {
        expect(shown.length, name).toBeGreaterThan(0);
        expect(shown.length, name).toBeLessThanOrEqual(24);
      }
    }
  });

  it("keeps every name short: at most four Chinese characters, or twelve Latin letters", () => {
    const used = new Set(everyConfigId.flatMap((configId) => botDifficulties.flatMap((difficulty) => [0, 1, 2].map((index) => botName(configId, difficulty, index)))));
    const tooLong: string[] = [];
    for (const name of used) {
      for (const language of ["en", "zh"] as const) {
        const shown = botNameIn(name, language);
        const limit = /[\u3040-\u30ff\u4e00-\u9fff]/.test(shown) ? 4 : 12;
        if ([...shown].length > limit) tooLong.push(`${shown} (${language})`);
      }
    }
    expect(tooLong).toEqual([]);
  });

  it("has a name a reader of either language can read for every bot", () => {
    const used = new Set(everyConfigId.flatMap((configId) => botDifficulties.flatMap((difficulty) => [0, 1, 2].map((index) => botName(configId, difficulty, index)))));
    const unreadable: string[] = [];
    for (const name of used) {
      // Kana and Chinese characters need a Latin form for an English reader; a Latin name needs a Chinese one.
      if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(botNameIn(name, "en"))) unreadable.push(`${name} (en)`);
      if (!/[\u4e00-\u9fff]/.test(botNameIn(name, "zh"))) unreadable.push(`${name} (zh)`);
    }
    expect(unreadable).toEqual([]);
  });
});
