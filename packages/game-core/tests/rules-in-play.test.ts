import { describe, expect, it } from "vitest";
import { reduceGame, startGame } from "../src/game";
import type { GameState, TrainCardFace } from "../src/types";
import { hudsonHustleMap as map } from "../../game-data/src";

/** A game past the opening ticket choice, with `faces` as the hand of the player to move. */
function table(playerNames: string[], faces: TrainCardFace[] = []): GameState {
  let state = startGame(map, { playerNames, seed: 11 });
  while (state.phase === "initialTickets") {
    const player = state.players[state.activePlayerIndex];
    state = reduceGame(state, { type: "select_initial_tickets", keptTicketIds: player.pendingTickets.slice(0, 2).map((ticket) => ticket.id) }, map);
  }
  return withHand(state, faces);
}

function withHand(state: GameState, faces: TrainCardFace[]): GameState {
  const next = structuredClone(state);
  next.players[next.activePlayerIndex].hand = faces.map((color, index) => ({ id: `held-${index}-${next.logSequence}`, color }));
  return next;
}

const endTurn = (state: GameState) => reduceGame(state, { type: "advance_turn" }, map);
const route = (id: string) => map.routes.find((entry) => entry.id === id)!;

describe("a ferry", () => {
  const ferry = route("hoboken-chelsea");

  it("cannot be paid for without the wild cards it asks for", () => {
    expect(ferry.type).toBe("ferry");
    const state = table(["A", "B"], ["ivory", "ivory", "ivory", "ivory"]);
    expect(() => reduceGame(state, { type: "claim_route", routeId: ferry.id, color: "ivory" }, map)).toThrow("You cannot afford that route.");
  });

  it("takes its wild cards first and the colour for the rest", () => {
    const state = table(["A", "B"], ["ivory", "ivory", "ivory", "locomotive"]);
    const after = reduceGame(state, { type: "claim_route", routeId: ferry.id, color: "ivory" }, map);
    const claim = after.routeClaims.at(-1)!;
    expect(claim.cardsSpent.filter((face) => face === "locomotive")).toHaveLength(ferry.locomotiveCost!);
    expect(claim.cardsSpent).toHaveLength(ferry.length);
    expect(after.players[0].hand.map((card) => card.color)).toEqual(["ivory"]);
  });
});

describe("a gray route", () => {
  const gray = route("newark-penn-newark-airport");

  it("takes any one colour, and never a mix", () => {
    const mixed = table(["A", "B"], ["amber", "cobalt"]);
    expect(() => reduceGame(mixed, { type: "claim_route", routeId: gray.id, color: "amber" }, map)).toThrow("You cannot afford that route.");
    const matched = table(["A", "B"], ["cobalt", "cobalt"]);
    expect(reduceGame(matched, { type: "claim_route", routeId: gray.id, color: "cobalt" }, map).routeClaims.at(-1)?.colorUsed).toBe("cobalt");
  });

  it("refuses another colour on a route that has one of its own", () => {
    const state = table(["A", "B"], ["amber", "amber", "amber"]);
    expect(() => reduceGame(state, { type: "claim_route", routeId: "hoboken-chelsea", color: "amber" }, map)).toThrow("This route requires a different color.");
  });
});

describe("a pair of twin routes", () => {
  const [first, second] = map.routes.filter((entry) => entry.twinGroup === "exchange-world");
  const pay = (state: GameState, id: string) => {
    const target = route(id);
    const color = target.color === "gray" ? "amber" : target.color;
    // Spare cards, in case the route is a tunnel and the cards turned over add to its price.
    const faces: TrainCardFace[] = [...Array(target.length + 3).fill(color), ...Array(target.locomotiveCost ?? 0).fill("locomotive")];
    return reduceGame(withHand(state, faces), { type: "claim_route", routeId: id, color }, map);
  };

  it("closes the second route at a table of two or three", () => {
    for (const names of [["A", "B"], ["A", "B", "C"]]) {
      const state = endTurn(pay(table(names), first.id));
      expect(() => pay(state, second.id)).toThrow("Only one of these parallel routes is available in a 2-3 player game.");
    }
  });

  it("leaves both open at a table of four", () => {
    const state = endTurn(pay(table(["A", "B", "C", "D"]), first.id));
    expect(pay(state, second.id).routeClaims.map((claim) => claim.routeId)).toEqual([first.id, second.id]);
  });
});

describe("stations", () => {
  /** The other player draws two cards, and the turn comes back. */
  const comeBack = (state: GameState): GameState => {
    let next = endTurn(state);
    next = reduceGame(next, { type: "draw_card", source: "deck" }, map);
    next = reduceGame(next, { type: "draw_card", source: "deck" }, map);
    return endTurn(next);
  };

  it("cost one card, then two, then three, each payment in one colour", () => {
    const cities = map.cities.slice(0, 3).map((city) => city.id);
    let state = table(["A", "B"], ["amber"]);
    state = comeBack(reduceGame(state, { type: "build_station", cityId: cities[0], color: "amber" }, map));

    expect(() => reduceGame(withHand(state, ["amber"]), { type: "build_station", cityId: cities[1], color: "amber" }, map)).toThrow("You cannot afford that station.");
    expect(() => reduceGame(withHand(state, ["amber", "cobalt"]), { type: "build_station", cityId: cities[1], color: "amber" }, map)).toThrow("You cannot afford that station.");
    state = comeBack(reduceGame(withHand(state, ["amber", "locomotive"]), { type: "build_station", cityId: cities[1], color: "amber" }, map));

    expect(() => reduceGame(withHand(state, ["amber", "amber"]), { type: "build_station", cityId: cities[2], color: "amber" }, map)).toThrow("You cannot afford that station.");
    state = reduceGame(withHand(state, ["amber", "amber", "amber"]), { type: "build_station", cityId: cities[2], color: "amber" }, map);
    expect(state.players[0].stationsLeft).toBe(0);
    expect(() => reduceGame(withHand(comeBack(state), ["amber"]), { type: "build_station", cityId: cities[0], color: "amber" }, map)).toThrow();
  });
});

describe("the end of the game", () => {
  it("gives every other player exactly one more turn after the trigger", () => {
    let state = table(["A", "B", "C"], ["cobalt", "cobalt"]);
    state.players[0].trainsLeft = 4;
    state = reduceGame(state, { type: "claim_route", routeId: "newark-penn-newark-airport", color: "cobalt" }, map);
    expect(state.finalRoundTriggeredBy).toBe(state.players[0].id);
    expect(state.finalRoundRemaining).toBe(2);

    const turns: string[] = [];
    state = endTurn(state);
    while (state.phase !== "gameOver") {
      turns.push(state.players[state.activePlayerIndex].name);
      state = reduceGame(state, { type: "draw_card", source: "deck" }, map);
      state = reduceGame(state, { type: "draw_card", source: "deck" }, map);
      state = endTurn(state);
    }
    expect(turns).toEqual(["B", "C"]);
  });

  it("adds finished tickets, takes away unfinished ones, pays for unbuilt stations, and shares the longest line when tied", () => {
    let state = table(["A", "B"]);
    const gray = route("newark-penn-newark-airport");
    const other = route("williamsburg-downtown-brooklyn");
    state.routeClaims = [
      { routeId: gray.id, playerId: state.players[0].id, colorUsed: "amber", cardsSpent: ["amber", "amber"], tunnelExtraCost: 0 },
      { routeId: other.id, playerId: state.players[1].id, colorUsed: "amber", cardsSpent: ["amber", "amber"], tunnelExtraCost: 0 }
    ];
    state.players[0].score = 2;
    state.players[1].score = 2;
    state.players[0].tickets = [{ id: "done", from: gray.from, to: gray.to, points: 5, bucket: "regular" }];
    state.players[1].tickets = [{ id: "missed", from: gray.from, to: other.to, points: 7, bucket: "regular" }];
    state.players[1].stationsLeft = 2;
    state.finalRoundRemaining = 0;
    state.turn.stage = "awaitingHandoff";

    state = endTurn(state);
    expect(state.phase).toBe("gameOver");
    const [a, b] = state.players;
    expect(a.endgame).toMatchObject({ ticketDelta: 5, completedTicketIds: ["done"], stationBonus: 3 * map.settings.stationValue, longestRouteLength: 2, longestRouteBonus: map.settings.longestRouteBonus });
    expect(b.endgame).toMatchObject({ ticketDelta: -7, failedTicketIds: ["missed"], stationBonus: 2 * map.settings.stationValue, longestRouteLength: 2, longestRouteBonus: map.settings.longestRouteBonus });
    expect(a.score).toBe(2 + 5 + 12 + 10);
    expect(b.score).toBe(2 - 7 + 8 + 10);
  });
});
