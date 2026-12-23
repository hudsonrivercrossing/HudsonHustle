import { describe, expect, it, vi } from "vitest";
import { chooseExpertAction, expertTuning as shippedTuning, type ExpertTuning } from "../src/bot-expert";
import { chooseHardAction } from "../src/bot-hard";
import { findShortestPath, type BotDecisionContext } from "../src/bot-shared";
import { reduceGame, startGame } from "../src/game";
import { playAction, toPrivateState, toPublicGameState } from "../src/projection";
import type { GameState, RouteDef, TicketDef, TrainCard, TrainCardColor } from "../src/types";
import { cards, claimFor, playToEnd, quickExpertTuning as expertTuning, scenario, ticket } from "./bot-test-helpers";
import { getHudsonHustleMapByConfigId, hudsonHustleMap } from "../../game-data/src";

// These tests play out look-aheads, and several take four to eight seconds on a slow machine: over the default five.
vi.setConfig({ testTimeout: 30_000 });

const map = hudsonHustleMap;
const plain = (route: RouteDef) => route.type === "normal" && route.color !== "gray" && !route.locomotiveCost && !route.twinGroup;
/** A link the bot can pay for with plain cards: no tunnel, ferry or locomotive cost, any colour. */
const payable = (route: RouteDef) => route.type === "normal" && !route.locomotiveCost && !route.twinGroup;
const ends = (routes: RouteDef[]) => new Set(routes.flatMap((route) => [route.from, route.to]));

function contextOf(state: GameState): BotDecisionContext {
  const player = state.players[state.activePlayerIndex]!;
  return { config: map, game: toPublicGameState(state), privateState: toPrivateState(state, player.id, "seat-1")!, difficulty: "expert" };
}

/**
 * A rival's way along a map ticket: the routes it already owns (`lead`) and the one open link
 * (`last`) whose loss costs it the longest detour, among links `accept` allows.
 */
function rivalApproach(accept: (link: RouteDef) => boolean): { lead: RouteDef[]; last: RouteDef } {
  let best: { lead: RouteDef[]; last: RouteDef; detour: number } | null = null;
  for (const mapTicket of map.tickets) {
    const path = findShortestPath(map, map.routes, mapTicket.from, mapTicket.to, (route) => route.length);
    for (const last of path) {
      if (!accept(last) || last.length > 3 || path.length < 2) {
        continue;
      }
      const lead = path.filter((route) => route !== last);
      const owned = new Set(lead.map((route) => route.id));
      const cost = (route: RouteDef) => (owned.has(route.id) ? 0 : route.length);
      const around = findShortestPath(map, map.routes.filter((route) => route.id !== last.id), mapTicket.from, mapTicket.to, cost);
      const detour = (around.length === 0 ? 99 : around.reduce((total, route) => total + cost(route), 0)) - last.length;
      if (!best || detour > best.detour) {
        best = { lead, last, detour };
      }
    }
  }
  if (!best) {
    throw new Error("No ticket on the map has a link the test can use.");
  }
  return best;
}

function colorFor(route: RouteDef): TrainCardColor {
  return route.color === "gray" ? "crimson" : route.color;
}

/** Every expert behaviour switched on, including those its default tuning leaves off. */
const allOn: ExpertTuning = {
  ...expertTuning,
  rushLengthBonus: 1,
  trailToStall: 20,
  denyMargin: 1,
  denyBlindDemand: 0.8,
  tunnelCushionByUnseen: 1
};

describe("expert bot", () => {
  it("claims the planned route a rival is closing in on before its other planned routes", () => {
    const { lead, last: contested } = rivalApproach(payable);
    const busy = ends([...lead, contested]);
    const other = map.routes.find(
      (route) => plain(route) && route.color !== colorFor(contested) && route.length <= 3 && ![route.from, route.to].some((city) => busy.has(city))
    )!;
    const tickets: TicketDef[] = [ticket(other.from, other.to, 5), ticket(contested.from, contested.to, 4)];
    const hand: TrainCard[] = cards(colorFor(contested), contested.length).concat(cards(colorFor(other), other.length));
    const state = scenario(tickets, hand);
    lead.forEach((route) => claimFor(state, 1, route));

    const hard = chooseHardAction(contextOf(state));
    expect(hard).toMatchObject({ type: "claim_route", routeId: other.id });
    expect(chooseExpertAction(contextOf(state), expertTuning)).toMatchObject({ type: "claim_route", routeId: contested.id });
  });

  it("blocks the last open link a rival's network is heading for", () => {
    const { lead, last } = rivalApproach(payable);
    const state = scenario([], cards(colorFor(last), last.length));
    lead.forEach((route) => claimFor(state, 1, route));
    // The map's best link to cut is worth a gain of about 7; the bar is set below it.
    expect(chooseExpertAction(contextOf(state), { ...expertTuning, blockMinGain: 6 })).toMatchObject({ type: "claim_route", routeId: last.id });
  });

  it("does not block a route whose twin stays open", () => {
    const { lead, last } = rivalApproach((route) => Boolean(route.twinGroup) && !route.locomotiveCost);
    // At four seats both routes of a twin pair can be claimed, so taking one shuts nobody out.
    const state = scenario([], cards(colorFor(last), last.length), 4);
    lead.forEach((route) => claimFor(state, 1, route));
    const action = chooseExpertAction(contextOf(state), expertTuning);
    expect(action).not.toMatchObject({ type: "claim_route", routeId: last.id });
  });

  it("spends its last turn scoring, not blocking", () => {
    const { lead, last } = rivalApproach(payable);
    const busy = ends([...lead, last]);
    const own = map.routes.find((route) => plain(route) && route.color !== colorFor(last) && ![route.from, route.to].some((city) => busy.has(city)))!;
    const state = scenario([ticket(own.from, own.to, 10)], cards(colorFor(last), last.length).concat(cards(colorFor(own), own.length)));
    lead.forEach((route) => claimFor(state, 1, route));
    state.finalRoundRemaining = 1;
    expect(chooseExpertAction(contextOf(state), expertTuning)).toMatchObject({ type: "claim_route", routeId: own.id });
  });

  it("stops drawing tickets and builds long when far ahead", () => {
    const color = "cobalt";
    const state = scenario([], cards(color, 6));
    state.players[0].score = 100;
    expect(chooseHardAction(contextOf(state))).toEqual({ type: "draw_tickets" });

    const action = chooseExpertAction(contextOf(state), allOn);
    expect(action).toMatchObject({ type: "claim_route" });
    const claimed = map.routes.find((route) => action?.type === "claim_route" && route.id === action.routeId)!;
    const longestPayable = Math.max(
      ...map.routes.filter((route) => (route.color === color || route.color === "gray") && route.type === "normal" && !route.locomotiveCost).map((route) => route.length)
    );
    expect(claimed.length).toBe(Math.min(6, longestPayable));
  });

  it("keeps drawing tickets when far behind even with a rival near the end", () => {
    const state = scenario([], []);
    state.players[1].score = 100;
    state.players[1].trainsLeft = 5;
    expect(chooseHardAction(contextOf(state))).not.toEqual({ type: "draw_tickets" });
    expect(chooseExpertAction(contextOf(state), allOn)).toEqual({ type: "draw_tickets" });
  });

  it("takes the face-up card a rival needs when two cards are worth the same to it", () => {
    const { lead, last } = rivalApproach((route) => payable(route) && route.color !== "gray");
    const busy = ends([...lead, last]);
    const free = (route: RouteDef) => plain(route) && route.length === 2 && ![route.from, route.to].some((city) => busy.has(city));
    const mineB = map.routes.find((route) => free(route) && route.color === last.color)!;
    const mineA = map.routes.find((route) => free(route) && route.color !== last.color && ![route.from, route.to].some((city) => [mineB.from, mineB.to].includes(city)))!;
    const state = scenario([ticket(mineA.from, mineA.to, 5), ticket(mineB.from, mineB.to, 5)], []);
    lead.forEach((route) => claimFor(state, 1, route));
    const filler = (["crimson", "amber", "emerald", "cobalt", "violet", "obsidian", "ivory", "rose"] as const).find(
      (color) => color !== mineA.color && color !== mineB.color
    )!;
    state.market = [
      { id: "m-a", color: mineA.color as TrainCardColor },
      { id: "m-b", color: mineB.color as TrainCardColor },
      ...cards(filler, 3).map((card, index) => ({ ...card, id: `m-f${index}` }))
    ];
    expect(chooseHardAction(contextOf(state))).toEqual({ type: "draw_card", source: "market", marketIndex: 0 });
    expect(chooseExpertAction(contextOf(state), allOn)).toEqual({ type: "draw_card", source: "market", marketIndex: 1 });
  });

  it("claims a tunnel without a spare card when its colour has mostly been seen", () => {
    const tunnel = map.routes.find((route) => route.type === "tunnel" && route.color !== "gray" && !route.locomotiveCost && !route.twinGroup)!;
    const state = scenario([ticket(tunnel.from, tunnel.to, 6)], cards(tunnel.color as TrainCardColor, tunnel.length));
    const seen = 12 - tunnel.length;
    const rivalId = state.players[1].id;
    state.players[1].hand = cards(tunnel.color as TrainCardColor, seen);
    state.moves = Array.from({ length: seen }, () => ({ type: "card_drawn" as const, playerId: rivalId, source: "market" as const, color: tunnel.color as TrainCardColor }));
    state.market = state.market.map((card, index) => ({ ...card, color: card.color === tunnel.color ? (index % 2 ? "rose" : "amber") : card.color }));
    expect(chooseHardAction(contextOf(state))).not.toMatchObject({ type: "claim_route", routeId: tunnel.id });
    expect(chooseExpertAction(contextOf(state), allOn)).toMatchObject({ type: "claim_route", routeId: tunnel.id });
  });

  it("stays legal over whole games at four seats", () => {
    for (const config of [map, getHudsonHustleMapByConfigId("berlin")]) {
      for (let seed = 1; seed <= 5; seed += 1) {
        expect(playToEnd(config, ["expert", "hard", "hard", "hard"], seed).phase).toBe("gameOver");
      }
    }
  });

  it("plays like hard when its rivals have shown nothing", () => {
    let state = startGame(map, { playerNames: ["A", "B"], seed: 21 });
    while (state.phase === "initialTickets") {
      const action = chooseHardAction(contextOf(state))!;
      state = reduceGame(state, action, map);
    }
    expect(chooseExpertAction(contextOf(state), expertTuning)).toEqual(chooseHardAction(contextOf(state)));
  });

  it("looks ahead the same way every time, and only from what its seat can see", () => {
    const searching: ExpertTuning = { ...expertTuning, searchWorlds: 3, searchTicketChoice: 1 };
    let state = startGame(map, { playerNames: ["A", "B"], seed: 31 });
    let checked = 0;
    for (let actions = 0; state.phase !== "gameOver" && checked < 25; actions += 1) {
      const player = state.players[state.activePlayerIndex]!;
      const action = player.id === "player-1" ? chooseExpertAction(contextOf(state), searching)! : chooseHardAction(contextOf(state))!;
      if (player.id === "player-1") {
        checked += 1;
        expect(chooseExpertAction(contextOf(state), searching)).toEqual(action);
        // Rearranging everything this seat cannot see must not change what it looks ahead to.
        const hidden = structuredClone(state);
        hidden.trainDeck.reverse();
        hidden.regularTickets.reverse();
        hidden.players[1]!.hand = hidden.players[1]!.hand.map((card, index) => ({ id: card.id, color: index % 2 === 0 ? "locomotive" : "rose" }));
        hidden.players[1]!.tickets = [...hidden.players[1]!.tickets].reverse();
        expect(chooseExpertAction(contextOf(hidden), searching)).toEqual(action);
      }
      state = playAction(state, player.id, action, map);
    }
    expect(checked).toBe(25);
  });

  it("thinks within its budget, which outranks its minimum of worlds down to the two any comparison needs", () => {
    const state = startGame(map, { playerNames: ["A", "B"], seed: 41 });
    let game = state;
    while (game.phase !== "main") {
      game = playAction(game, game.players[game.activePlayerIndex]!.id, chooseHardAction(contextOf(game))!, map);
    }
    const thinking = (stepBudget: number) => {
      const report = { worlds: 0, steps: 0 };
      chooseExpertAction(contextOf(game), { ...expertTuning, searchWorlds: 40, searchMinWorlds: 4, searchStepBudget: stepBudget }, report);
      return report;
    };
    const generous = thinking(Number.POSITIVE_INFINITY);
    expect(generous.worlds).toBe(40);
    const perWorld = generous.steps / generous.worlds;

    const tight = thinking(perWorld * 10);
    expect(tight.worlds).toBeGreaterThanOrEqual(4);
    expect(tight.worlds).toBeLessThan(40);
    // It stops when one more world would not fit, so it never overshoots by more than one world.
    expect(tight.steps).toBeLessThanOrEqual(perWorld * 10 + perWorld * 1.5);

    expect(thinking(1).worlds).toBe(2);
  });

  it("plays its heuristic's move when the budget leaves fewer worlds than its minimum: too few to trust", () => {
    let game = startGame(map, { playerNames: ["A", "B"], seed: 43 });
    let checked = 0;
    while (game.phase !== "gameOver" && checked < 30) {
      const player = game.players[game.activePlayerIndex]!;
      if (game.phase === "main" && player.id === "player-1") {
        const hurried = chooseExpertAction(contextOf(game), { ...expertTuning, searchWorlds: 48, searchMinWorlds: 6, searchStepBudget: 1 });
        expect(hurried).toEqual(chooseExpertAction(contextOf(game), expertTuning));
        checked += 1;
      }
      game = playAction(game, player.id, chooseHardAction(contextOf(game))!, map);
    }
    expect(checked).toBe(30);
  });

  it("halves its budget at four seats, where each simulated step costs about twice as much", () => {
    let game = startGame(map, { playerNames: ["A", "B", "C", "D"], seed: 41 });
    while (game.phase !== "main") {
      game = playAction(game, game.players[game.activePlayerIndex]!.id, chooseHardAction(contextOf(game))!, map);
    }
    const report = { worlds: 0, steps: 0 };
    chooseExpertAction(contextOf(game), { ...expertTuning, searchWorlds: 48, searchMinWorlds: 6, searchStepBudget: 6000 }, report);
    expect(report.worlds).toBeGreaterThanOrEqual(2);
    expect(report.steps).toBeLessThan(4500);
  });

  it("plays out its look-ahead with bots that do not themselves look ahead, so a move ends within its budget", () => {
    let game = startGame(map, { playerNames: ["A", "B"], seed: 41 });
    while (game.phase !== "main") {
      game = playAction(game, game.players[game.activePlayerIndex]!.id, chooseHardAction(contextOf(game))!, map);
    }
    const report = { worlds: 0, steps: 0 };
    expect(chooseExpertAction(contextOf(game), shippedTuning, report)).not.toBeNull();
    expect(report.worlds).toBeGreaterThanOrEqual(shippedTuning.searchMinWorlds);
  });

  it("stops playing out moves that are clearly worse than its own, to think harder about the close ones", () => {
    let game = startGame(map, { playerNames: ["A", "B"], seed: 41 });
    while (game.phase !== "main") {
      game = playAction(game, game.players[game.activePlayerIndex]!.id, chooseHardAction(contextOf(game))!, map);
    }
    const cost = (searchConfidence: number) => {
      const report = { worlds: 0, steps: 0 };
      chooseExpertAction(contextOf(game), { ...expertTuning, searchWorlds: 40, searchMinWorlds: 4, searchStepBudget: Number.POSITIVE_INFINITY, searchConfidence }, report);
      return report;
    };
    // With an impossible bar nothing is ever judged clearly worse, so every move is played in every world.
    const neverDrops = cost(Number.POSITIVE_INFINITY);
    const drops = cost(2);
    expect(drops.steps).toBeLessThan(neverDrops.steps);
  });
});

