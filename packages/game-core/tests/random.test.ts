import { describe, expect, it } from "vitest";
import { nextRandomInt, shuffleWithSeed, toRngState } from "../src/random";

describe("the shuffle", () => {
  it("gives the same order for the same seed and keeps every item", () => {
    const items = Array.from({ length: 110 }, (_, index) => index);
    const first = shuffleWithSeed(items, 7);
    const second = shuffleWithSeed(items, 7);
    expect(second.value).toEqual(first.value);
    expect([...first.value].sort((a, b) => a - b)).toEqual(items);
    expect(shuffleWithSeed(items, 8).value).not.toEqual(first.value);
  });

  it("carries on from a full state, and from the single number older saves hold", () => {
    const items = ["a", "b", "c", "d", "e", "f"];
    const first = shuffleWithSeed(items, [1, 2, 3, 4]);
    expect(first.nextState).toHaveLength(4);
    expect(shuffleWithSeed(items, first.nextState).value).toHaveLength(items.length);
    expect(shuffleWithSeed(items, 1234567).value).toHaveLength(items.length);
    expect(() => shuffleWithSeed(items, [1, 2])).toThrow();
  });

  it("never points past the end of the list, even on the largest draw", () => {
    // The old generator could return exactly 1, which put a hole in the deck once in four billion shuffles.
    let state = toRngState(653637408);
    for (let round = 0; round < 20000; round += 1) {
      const next = nextRandomInt(state, 5);
      expect(next.value).toBeGreaterThanOrEqual(0);
      expect(next.value).toBeLessThan(5);
      state = next.nextState;
    }
    for (let seed = 0; seed < 2000; seed += 1) {
      const shuffled = shuffleWithSeed([1, 2, 3, 4, 5], seed).value;
      expect(shuffled).toHaveLength(5);
      expect(shuffled.every((item) => item !== undefined)).toBe(true);
    }
  });

  it("spreads its picks evenly enough", () => {
    const counts = [0, 0, 0, 0, 0, 0];
    let state = toRngState(99);
    for (let round = 0; round < 60000; round += 1) {
      const next = nextRandomInt(state, 6);
      counts[next.value] += 1;
      state = next.nextState;
    }
    for (const count of counts) {
      expect(count).toBeGreaterThan(9500);
      expect(count).toBeLessThan(10500);
    }
  });
});
