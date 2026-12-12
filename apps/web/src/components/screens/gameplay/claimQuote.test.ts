import { describe, expect, it } from "vitest";
import type { GameEvent, MapConfig } from "@hudson-hustle/game-core";
import { claimQuoteFromEvents } from "./claimQuote";

const config = {
  cities: [
    { id: "a", name: "流沙河", quote: { text: "八百流沙界，三千弱水深。", where: "流沙河岸石碑", source: "第 22 回" } },
    { id: "b", name: "五庄观" },
    { id: "c", name: "白虎岭" }
  ],
  routes: [
    { id: "a-b", from: "a", to: "b", quote: { text: "我这净瓶底的甘露水，善治得仙树灵苗。", speaker: "观音菩萨", source: "第 26 回" } },
    { id: "b-c", from: "b", to: "c" }
  ]
} as unknown as MapConfig;
const players = [
  { id: "p1", name: "Ava", color: "harbor-blue" },
  { id: "p2", name: "Beau", color: "signal-red" }
];
const event = (seq: number, body: Record<string, unknown>) => ({ ...body, seq }) as GameEvent;

describe("claimQuoteFromEvents", () => {
  it("gives the route's line, who claimed it and where, for a claimed route", () => {
    expect(claimQuoteFromEvents([event(7, { type: "route_claimed", playerId: "p2", routeId: "a-b", points: 2 })], config, players)).toEqual({
      key: "7",
      playerName: "Beau",
      seatColor: "signal-red",
      place: "流沙河 → 五庄观",
      quote: { text: "我这净瓶底的甘露水，善治得仙树灵苗。", speaker: "观音菩萨", source: "第 26 回" }
    });
  });

  it("gives the station's line when a station is built", () => {
    const found = claimQuoteFromEvents([event(3, { type: "station_built", playerId: "p1", cityId: "a" })], config, players);
    expect(found).toMatchObject({ playerName: "Ava", place: "流沙河", quote: { text: "八百流沙界，三千弱水深。", where: "流沙河岸石碑", source: "第 22 回" } });
  });

  it("is silent for a route or station with no line, and for a tunnel that failed", () => {
    expect(claimQuoteFromEvents([event(1, { type: "route_claimed", playerId: "p1", routeId: "b-c", points: 2 })], config, players)).toBeNull();
    expect(claimQuoteFromEvents([event(2, { type: "station_built", playerId: "p1", cityId: "b" })], config, players)).toBeNull();
    expect(claimQuoteFromEvents([event(4, { type: "tunnel_failed", playerId: "p1", routeId: "a-b" })], config, players)).toBeNull();
  });

  it("shows the newest claim when several arrive together", () => {
    const found = claimQuoteFromEvents(
      [event(5, { type: "station_built", playerId: "p1", cityId: "a" }), event(6, { type: "card_drawn", playerId: "p2", source: "deck" }), event(8, { type: "route_claimed", playerId: "p2", routeId: "a-b", points: 2 })],
      config,
      players
    );
    expect(found?.key).toBe("8");
  });
});
