import { describe, expect, it } from "vitest";
import { botDifficulties } from "@hudson-hustle/game-core";
import { botName, botNameConfigIds, hudsonHustleReleasedConfigs } from "../src/index";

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
    expect(botName("a-map-with-no-set", "hard", 0)).toBe("George Stephenson");
  });

  it("uses the map's own names where it has them", () => {
    expect(botName("xiyou", "hard", 0)).toBe("二郎神");
    expect(botName("eighty-days", "hard", 0)).toBe("Phileas Fogg");
  });

  it("still tells a fourth bot apart", () => {
    expect(botName("henan", "easy", 3)).toBe("愚公 2");
  });
});
