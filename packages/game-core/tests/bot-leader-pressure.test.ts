import { describe, expect, it } from "vitest";
import { chooseExpertAction, type ExpertTuning } from "../src/bot-expert";
import { findShortestPath, type BotDecisionContext } from "../src/bot-shared";
import { toPrivateState, toPublicGameState } from "../src/projection";
import type { GameState, RouteDef, TrainCardColor } from "../src/types";
import { cards, claimFor, quickExpertTuning as expertTuning, scenario } from "./bot-test-helpers";
import { hudsonHustleMap } from "../../game-data/src";

// A table of bots each presses whoever is clearly ahead, independently and from public play only.

const map = hudsonHustleMap;

function contextOf(state: GameState): BotDecisionContext {
  const player = state.players[state.activePlayerIndex]!;
  return { config: map, game: toPublicGameState(state), privateState: toPrivateState(state, player.id, "seat-1")!, difficulty: "expert" };
}

/** A rival's way along a map ticket: the routes it owns and the plain open link whose loss costs it most. */
function approach(): { lead: RouteDef[]; last: RouteDef } {
  let best: { lead: RouteDef[]; last: RouteDef; detour: number } | null = null;
  for (const mapTicket of map.tickets) {
    const path = findShortestPath(map, map.routes, mapTicket.from, mapTicket.to, (route) => route.length);
    for (const last of path) {
      if (last.type !== "normal" || last.locomotiveCost || last.twinGroup || last.length > 3 || path.length < 2) continue;
      const lead = path.filter((route) => route !== last);
      const owned = new Set(lead.map((route) => route.id));
      const cost = (route: RouteDef) => (owned.has(route.id) ? 0 : route.length);
      const around = findShortestPath(map, map.routes.filter((route) => route.id !== last.id), mapTicket.from, mapTicket.to, cost);
      const detour = (around.length === 0 ? 99 : around.reduce((total, route) => total + cost(route), 0)) - last.length;
      if (!best || detour > best.detour) best = { lead, last, detour };
    }
  }
  return best!;
}

const off: ExpertTuning = { ...expertTuning, leaderPressure: 0 };
const pressing: ExpertTuning = { ...expertTuning, leaderPressure: 1, leaderMargin: 15, threatWeightLeader: 2, threatWeightOthers: 0.25 };

/** Three seats: the bot first; seat 2 heads for `last`, scoring `approacherScore`; seat 3 scores `otherScore`. */
function table(myScore: number, approacherScore: number, otherScore: number): { state: GameState; last: RouteDef } {
  const { lead, last } = approach();
  const color: TrainCardColor = last.color === "gray" ? "crimson" : last.color;
  const state = scenario([], cards(color, last.length), 3);
  lead.forEach((route) => claimFor(state, 1, route));
  state.players[0]!.score = myScore;
  state.players[1]!.score = approacherScore;
  state.players[2]!.score = otherScore;
  return { state, last };
}

const blocks = (action: ReturnType<typeof chooseExpertAction>, route: RouteDef) => action?.type === "claim_route" && action.routeId === route.id;

describe("pressing the leader", () => {
  it("cuts a clear leader's link that it would leave alone for anyone else", () => {
    const { state, last } = table(10, 90, 10);
    // A bar the link alone does not clear; the leader's threat lifts it over.
    expect(blocks(chooseExpertAction(contextOf(state), { ...off, blockMinGain: 12 }), last)).toBe(false);
    expect(blocks(chooseExpertAction(contextOf(state), { ...pressing, blockMinGain: 12 }), last)).toBe(true);
  });

  it("leaves a trailing player's link alone while someone else clearly leads", () => {
    const { state, last } = table(10, 0, 90);
    expect(blocks(chooseExpertAction(contextOf(state), { ...off, blockMinGain: 6 }), last)).toBe(true);
    expect(blocks(chooseExpertAction(contextOf(state), { ...pressing, blockMinGain: 6 }), last)).toBe(false);
  });

  it("plays as it would without pressing when it leads itself", () => {
    const { state, last } = table(90, 0, 10);
    expect(blocks(chooseExpertAction(contextOf(state), { ...pressing, blockMinGain: 6 }), last)).toBe(true);
    expect(chooseExpertAction(contextOf(state), { ...pressing, blockMinGain: 6 })).toEqual(chooseExpertAction(contextOf(state), { ...off, blockMinGain: 6 }));
  });

  it("plays as it would without pressing when nobody clearly leads", () => {
    const { state } = table(20, 22, 18);
    expect(chooseExpertAction(contextOf(state), { ...pressing, blockMinGain: 6 })).toEqual(chooseExpertAction(contextOf(state), { ...off, blockMinGain: 6 }));
  });

  it("does not start the final round while someone else clearly leads", () => {
    const route = map.routes.find((candidate) => candidate.type === "normal" && candidate.color !== "gray" && !candidate.locomotiveCost && candidate.length === 3)!;
    const state = scenario([], cards(route.color as TrainCardColor, 3), 3);
    state.players[0]!.trainsLeft = 4;
    state.players[1]!.score = 90;
    const ends = (action: ReturnType<typeof chooseExpertAction>) => action?.type === "claim_route" && action.routeId === route.id;
    expect(ends(chooseExpertAction(contextOf(state), off))).toBe(true);
    expect(ends(chooseExpertAction(contextOf(state), pressing))).toBe(false);
  });
});

