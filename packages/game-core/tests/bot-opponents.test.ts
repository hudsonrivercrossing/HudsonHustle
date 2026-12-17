import { describe, expect, it } from "vitest";
import { readRivals, unseenCards } from "../src/bot-opponents";
import { findShortestPath, type BotDecisionContext } from "../src/bot-shared";
import { toPrivateState, toPublicGameState } from "../src/projection";
import { trainDeckCounts } from "../src/rules";
import type { GameState, RouteDef } from "../src/types";
import { cards, claimFor, scenario } from "./bot-test-helpers";
import { hudsonHustleMap } from "../../game-data/src";

const map = hudsonHustleMap;

function contextOf(state: GameState): BotDecisionContext {
  return { config: map, game: toPublicGameState(state), privateState: toPrivateState(state, state.players[0].id, "seat-1")! };
}

/** A ticket whose shortest path runs over at least three routes, and that path. */
function longPath(): { path: RouteDef[] } {
  for (const candidate of map.tickets) {
    const path = findShortestPath(map, map.routes, candidate.from, candidate.to, (route) => route.length);
    if (path.length >= 3 && path.every((route) => !route.twinGroup)) {
      return { path };
    }
  }
  throw new Error("No ticket with a three-route path.");
}

describe("reading rivals", () => {
  it("reads no demand from a rival with no routes", () => {
    const state = scenario([], []);
    state.moves = undefined;
    const [rival] = readRivals(contextOf(state));
    expect(rival!.playerId).toBe(state.players[1].id);
    expect([...rival!.routeDemand.values()].every((demand) => demand === 0)).toBe(true);
    expect([...rival!.knownCards.values()].every((count) => count === 0)).toBe(true);
  });

  it("thinks a rival whose routes run toward a city wants the open route that finishes the way there", () => {
    const state = scenario([], []);
    const { path } = longPath();
    claimFor(state, 1, path[0]!);
    claimFor(state, 1, path[1]!);
    const [rival] = readRivals(contextOf(state));
    expect(rival!.routeDemand.get(path[2]!.id) ?? 0).toBeGreaterThan(0.5);

    // The open route farthest from anything the rival owns is wanted hardly at all.
    const rivalCities = new Set([path[0]!, path[1]!].flatMap((route) => [route.from, route.to]));
    const hops = (city: string) =>
      Math.min(...[...rivalCities].map((own) => findShortestPath(map, map.routes, own, city, () => 1).length));
    const far = map.routes
      .filter((route) => !path.slice(0, 2).includes(route))
      .sort((left, right) => Math.min(hops(right.from), hops(right.to)) - Math.min(hops(left.from), hops(left.to)))[0]!;
    expect(rival!.routeDemand.get(far.id) ?? 0).toBeLessThan(0.1);
  });

  it("counts face-up cards a rival took and forgets them once spent", () => {
    const state = scenario([], []);
    const rivalId = state.players[1].id;
    // Which route does not matter: only the cards the claim spent are read.
    const route = map.routes[0]!;
    state.players[1].hand = cards("crimson", 1).concat(cards("amber", 4));
    state.routeClaims.push({ routeId: route.id, playerId: rivalId, colorUsed: "crimson", cardsSpent: ["crimson", "crimson"], tunnelExtraCost: 0 });
    state.moves = [
      { type: "card_drawn", playerId: rivalId, source: "market", color: "crimson" },
      { type: "card_drawn", playerId: rivalId, source: "market", color: "crimson" },
      { type: "card_drawn", playerId: rivalId, source: "market", color: "crimson" },
      { type: "route_claimed", playerId: rivalId, routeId: route.id, points: 2 },
      { type: "card_drawn", playerId: rivalId, source: "market", color: "amber" }
    ];
    const [rival] = readRivals(contextOf(state));
    expect(rival!.knownCards.get("crimson")).toBe(1);
    expect(rival!.knownCards.get("amber")).toBe(1);
  });

  it("never estimates more cards than a rival holds, nor fewer than none", () => {
    const state = scenario([], []);
    const rivalId = state.players[1].id;
    state.players[1].hand = cards("cobalt", 2);
    // Five cobalt seen, then a station paid for out of sight, then a claim that spent more than was seen.
    const route = map.routes.find((candidate) => candidate.color === "amber" && !candidate.locomotiveCost)!;
    state.routeClaims.push({ routeId: route.id, playerId: rivalId, colorUsed: "amber", cardsSpent: Array(route.length).fill("amber"), tunnelExtraCost: 0 });
    state.moves = [
      ...Array.from({ length: 5 }, () => ({ type: "card_drawn" as const, playerId: rivalId, source: "market" as const, color: "cobalt" as const })),
      { type: "station_built", playerId: rivalId, cityId: map.cities[0]!.id },
      { type: "route_claimed", playerId: rivalId, routeId: route.id, points: 1 }
    ];
    const [rival] = readRivals(contextOf(state));
    expect(rival!.knownCards.get("cobalt")).toBe(2);
    expect(rival!.knownCards.get("amber") ?? 0).toBe(0);
  });

  it("leaves out of the unseen pile the cards it can see", () => {
    const state = scenario([], cards("rose", 3));
    const rivalId = state.players[1].id;
    state.players[1].hand = cards("violet", 4);
    state.moves = [{ type: "card_drawn", playerId: rivalId, source: "market", color: "violet" }];
    const context = contextOf(state);
    const rivals = readRivals(context);
    const unseen = unseenCards(context, rivals);
    const total = [...unseen.values()].reduce((sum, count) => sum + count, 0);
    const deck = [...trainDeckCounts().values()].reduce((sum, count) => sum + count, 0);
    expect(deck).toBe(110);
    expect(total).toBe(110 - 3 - context.game.market.length - 1);
    expect(unseen.get("rose")).toBe(12 - 3 - context.game.market.filter((card) => card.color === "rose").length);
  });
});
