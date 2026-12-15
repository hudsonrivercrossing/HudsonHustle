import { describe, expect, it } from "vitest";
import { reduceGame, startGame, type GameState } from "@hudson-hustle/game-core";
import { hudsonHustleMap } from "@hudson-hustle/game-data";
import { mapWords } from "../../ui/game";
import { canDrawCards, describeRouteCost, describeTunnelRisk, getRouteUnavailableReason, tunnelSpareCards } from "./routeAvailability";

/** The line as an English table shows it. Every wording below is what the player reads. */
const english = mapWords(undefined);
const reason = (input: Parameters<typeof getRouteUnavailableReason>[0]) => {
  const line = getRouteUnavailableReason(input);
  return line === null ? null : english.show(line);
};
const cost = (route: Parameters<typeof describeRouteCost>[0]) => english.show(describeRouteCost(route));
const risk = (...input: Parameters<typeof describeTunnelRisk>) => describeTunnelRisk(...input).map((line) => english.show(line));

function mainPhaseState(playerNames = ["Ava", "Beau"]): GameState {
  let state = startGame(hudsonHustleMap, { playerNames, seed: 7 });
  while (state.phase === "initialTickets") {
    const player = state.players[state.activePlayerIndex];
    state = reduceGame(
      state,
      { type: "select_initial_tickets", keptTicketIds: player.pendingTickets.slice(0, 2).map((ticket) => ticket.id) },
      hudsonHustleMap
    );
  }
  return state;
}

const route = hudsonHustleMap.routes.find((candidate) => !candidate.twinGroup)!;
const twin = hudsonHustleMap.routes.find((candidate) => candidate.twinGroup)!;
const twinPartner = hudsonHustleMap.routes.find((candidate) => candidate.twinGroup === twin.twinGroup && candidate.id !== twin.id)!;

describe("getRouteUnavailableReason", () => {
  it("asks a waiting player to wait", () => {
    const game = mainPhaseState();
    expect(reason({ game, config: hudsonHustleMap, routeId: route.id, canAct: false })).toBe("Wait for your turn to claim a route.");
  });

  it("names the owner of a claimed route", () => {
    const game = mainPhaseState();
    game.routeClaims.push({ routeId: route.id, playerId: "player-2", colorUsed: "ivory", cardsSpent: [], tunnelExtraCost: 0 });
    expect(reason({ game, config: hudsonHustleMap, routeId: route.id, canAct: true })).toBe("Already claimed by Beau.");
  });

  it("explains a blocked parallel route in a small game", () => {
    const game = mainPhaseState();
    game.routeClaims.push({ routeId: twinPartner.id, playerId: "player-2", colorUsed: "ivory", cardsSpent: [], tunnelExtraCost: 0 });
    expect(reason({ game, config: hudsonHustleMap, routeId: twin.id, canAct: true })).toBe(
      "This parallel route is closed in a 2-player game because Beau claimed its twin."
    );
  });

  it("says a draw must be finished first", () => {
    let game = mainPhaseState();
    game = reduceGame(game, { type: "draw_card", source: "deck" }, hudsonHustleMap);
    expect(reason({ game, config: hudsonHustleMap, routeId: route.id, canAct: true })).toBe("Finish drawing before claiming a route.");
  });

  it("says what the player holds when they cannot pay", () => {
    const game = mainPhaseState();
    const colored = hudsonHustleMap.routes.find((candidate) => candidate.color !== "gray" && candidate.type === "normal" && !candidate.locomotiveCost)!;
    game.players[0].hand = colored.length > 1 ? [{ id: "a", color: "locomotive" }] : [];
    const held = colored.length > 1 ? "1 wild card" : "0 wild cards";
    expect(reason({ game, config: hudsonHustleMap, routeId: colored.id, canAct: true })).toBe(
      `Not enough cards yet. You hold 0 ${colored.color} and ${held}.`
    );
  });

  it("says when the player is out of trains", () => {
    const game = mainPhaseState();
    game.players[0].trainsLeft = 0;
    expect(reason({ game, config: hudsonHustleMap, routeId: route.id, canAct: true })).toBe(
      `This route needs ${route.length} trains and you have 0 left.`
    );
  });

  it("returns null for an unknown route", () => {
    expect(reason({ game: mainPhaseState(), config: hudsonHustleMap, routeId: "nope", canAct: true })).toBeNull();
  });
});

describe("canDrawCards", () => {
  it("allows a second draw but not a third", () => {
    let game = mainPhaseState();
    expect(canDrawCards(game, true)).toBe(true);
    expect(canDrawCards(game, false)).toBe(false);
    game = reduceGame(game, { type: "draw_card", source: "deck" }, hudsonHustleMap);
    expect(canDrawCards(game, true)).toBe(true);
    game = reduceGame(game, { type: "draw_card", source: "deck" }, hudsonHustleMap);
    expect(canDrawCards(game, true)).toBe(false);
  });

  it("stops drawing while tickets are being chosen", () => {
    const game = reduceGame(mainPhaseState(), { type: "draw_tickets" }, hudsonHustleMap);
    expect(canDrawCards(game, true)).toBe(false);
  });
});

describe("describeRouteCost", () => {
  const base = { id: "r", from: "a", to: "b" } as const;

  it("covers colored, gray, ferry and tunnel routes", () => {
    expect(cost({ ...base, length: 3, color: "cobalt", type: "normal" })).toBe("Costs 3 cobalt cards. Wild cards count as any color.");
    expect(cost({ ...base, length: 1, color: "gray", type: "normal" })).toBe("Costs 1 card of any one color. Wild cards count as any color.");
    expect(cost({ ...base, length: 4, color: "gray", type: "ferry", locomotiveCost: 1 })).toBe(
      "Costs 4 cards of any one color, at least 1 wild card among them."
    );
    expect(cost({ ...base, length: 2, color: "rose", type: "tunnel" })).toBe("Costs 2 rose cards. Wild cards count as any color.");
  });
});

describe("describeTunnelRisk", () => {
  const tunnel = hudsonHustleMap.routes.find((candidate) => candidate.type === "tunnel" && candidate.color !== "gray" && !candidate.locomotiveCost)!;
  const color = tunnel.color as Exclude<typeof tunnel.color, "gray">;
  const cards = (count: number, face: string) => Array.from({ length: count }, (_, index) => ({ id: `${face}-${index}`, color: face })) as GameState["players"][number]["hand"];

  it("says nothing about a route that is not a tunnel", () => {
    expect(risk(route.type === "tunnel" ? { ...route, type: "normal" } : route, [], [])).toEqual([]);
  });

  it("explains the surcharge and the lost turn even before the player can pay", () => {
    expect(risk(tunnel, [], [])).toEqual([
      "Three cards are turned over when you claim. Each one in your color, and each Wild card, costs one more card.",
      "If you cannot pay the extra, the claim fails and your turn is spent. You keep your cards."
    ]);
  });

  it("warns a hand that holds exactly the price", () => {
    const hand = cards(tunnel.length, color);
    expect(tunnelSpareCards(hand, tunnel, [color])).toBe(0);
    expect(risk(tunnel, hand, [color]).at(-1)).toBe("You have no spare cards: any extra cost fails this claim.");
  });

  it("counts wild cards as spare and stops at the most a tunnel can add", () => {
    const oneSpare = [...cards(tunnel.length, color), ...cards(1, "locomotive")];
    expect(risk(tunnel, oneSpare, [color]).at(-1)).toBe("You can cover 1 extra card.");
    const plenty = [...cards(tunnel.length, color), ...cards(5, "locomotive")];
    expect(tunnelSpareCards(plenty, tunnel, [color])).toBe(3);
    expect(risk(tunnel, plenty, [color]).at(-1)).toBe("You can cover the most it can cost.");
  });
});
