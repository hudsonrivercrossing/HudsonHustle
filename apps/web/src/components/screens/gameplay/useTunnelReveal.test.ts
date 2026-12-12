import { describe, expect, it } from "vitest";
import type { GameEvent, MapConfig } from "@hudson-hustle/game-core";
import { addsToTunnelCost } from "../../ui/game";
import { tunnelRevealsFromEvents } from "./useTunnelReveal";

const config = {
  cities: [
    { id: "sec", name: "Secaucus" },
    { id: "penn", name: "Penn District" }
  ],
  routes: [{ id: "sec-penn", from: "sec", to: "penn" }]
} as unknown as MapConfig;
const players = [{ id: "p1", name: "Ava" }];

function event(seq: number, body: Record<string, unknown>): GameEvent {
  return { seq, ...body } as unknown as GameEvent;
}

describe("tunnelRevealsFromEvents", () => {
  it("keeps every attempt, in order, with the colour that was paid", () => {
    const reveals = tunnelRevealsFromEvents(
      [
        event(4, { type: "route_claimed", playerId: "p1", routeId: "sec-penn", points: 4, tunnel: { cards: ["rose", "ivory"], extraCost: 1, color: "rose" } }),
        event(5, { type: "route_claimed", playerId: "p1", routeId: "sec-penn", points: 2 }),
        event(6, { type: "tunnel_failed", playerId: "p1", routeId: "sec-penn", tunnel: { cards: ["locomotive"], extraCost: 1, color: "ivory" } })
      ],
      players,
      config
    );
    expect(reveals).toMatchObject([
      { key: "4", playerName: "Ava", routeLabel: "Secaucus → Penn District", paidColor: "rose", claimed: true, points: 4, extraCost: 1 },
      { key: "6", paidColor: "ivory", claimed: false, points: 0 }
    ]);
  });

  it("has no paid colour for an attempt recorded before it was kept", () => {
    const [reveal] = tunnelRevealsFromEvents(
      [event(1, { type: "route_claimed", playerId: "p1", routeId: "sec-penn", points: 4, tunnel: { cards: ["rose"], extraCost: 1 } })],
      players,
      config
    );
    expect(reveal.paidColor).toBeNull();
  });
});

describe("addsToTunnelCost", () => {
  it("counts the paid colour and locomotives, nothing else", () => {
    expect(addsToTunnelCost("rose", "rose")).toBe(true);
    expect(addsToTunnelCost("locomotive", "rose")).toBe(true);
    expect(addsToTunnelCost("ivory", "rose")).toBe(false);
  });

  it("marks nothing when the paid colour is unknown", () => {
    expect(addsToTunnelCost("locomotive", null)).toBe(false);
  });
});
