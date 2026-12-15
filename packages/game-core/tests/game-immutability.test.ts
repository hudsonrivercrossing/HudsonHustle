import { describe, expect, it } from "vitest";
import { getCurrentPlayer, startGame } from "../src/game";
import { chooseBotActionForActivePlayer, playAction } from "../src/projection";
import type { BotTier } from "../src/bot-policy";
import type { GameState } from "../src/types";
import { getHudsonHustleMapByConfigId, hudsonHustleMap } from "../../game-data/src";

function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
}

describe("the reducer", () => {
  it.each([
    ["New York", hudsonHustleMap],
    ["Berlin", getHudsonHustleMapByConfigId("berlin")]
  ])("never changes the state it was given, over whole games on %s", (_name, config) => {
    for (const [seed, tiers] of [
      [3, ["hard", "standard"]],
      [4, ["expert", "hard", "easy", "standard"]]
    ] as Array<[number, BotTier[]]>) {
      let state: GameState = deepFreeze(startGame(config, { playerNames: tiers.map((tier) => tier), seed }));
      for (let actions = 0; state.phase !== "gameOver"; actions += 1) {
        expect(actions).toBeLessThan(4000);
        const tier = tiers[state.activePlayerIndex]!;
        const action = chooseBotActionForActivePlayer(state, config, tier);
        state = deepFreeze(playAction(state, getCurrentPlayer(state).id, action, config));
      }
    }
  });
});
