import { describe, expect, it } from "vitest";
import type { BotTier } from "../src/bot-policy";
import type { MapConfig } from "../src/types";
import { playToEnd } from "./bot-test-helpers";
import { getHudsonHustleMapByConfigId, hudsonHustleMap } from "../../game-data/src";

// The hard bot's play, recorded move for move. Refactoring the hard bot must leave these unchanged;
// a deliberate change to how it plays records them again.

function fnv1a(text: string, hash = 0x811c9dc5): number {
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

function fingerprint(config: MapConfig): string {
  let hash = 0x811c9dc5;
  const play = (tiers: BotTier[], seed: number) =>
    playToEnd(config, tiers, seed, (_, action) => {
      hash = fnv1a(JSON.stringify(action), hash);
    });
  for (let seed = 1; seed <= 10; seed += 1) {
    play(["hard", "standard"], seed);
  }
  for (let seed = 1; seed <= 5; seed += 1) {
    play(["hard", "standard", "hard", "standard"], seed);
  }
  return hash.toString(16);
}

describe("hard bot fingerprint", () => {
  it("plays the New York map exactly as recorded", () => {
    expect(fingerprint(hudsonHustleMap)).toBe("30539ff5");
  });

  it("plays Berlin exactly as recorded", () => {
    expect(fingerprint(getHudsonHustleMapByConfigId("berlin"))).toBe("5e79a8ba");
  });
});
