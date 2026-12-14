import { beforeEach, describe, expect, it } from "vitest";
import { coachHints, completedMoments, markMomentSeen, pickCoachMoment, readSeenMoments, resetTips, turnOffTips, type CoachContext } from "./coachHints";

const idle: CoachContext = {
  phase: "main",
  canAct: true,
  privateInfoHidden: false,
  choosingTickets: false,
  turnStage: "idle",
  routeSelected: false,
  citySelected: false,
  finalRound: false
};

describe("pickCoachMoment", () => {
  it("explains tickets while the player is choosing them, before anything else", () => {
    expect(pickCoachMoment({ ...idle, phase: "initialTickets", choosingTickets: true })).toBe("choose-tickets");
    expect(pickCoachMoment({ ...idle, choosingTickets: true, routeSelected: true })).toBe("choose-tickets");
  });

  it("follows what the player is doing on their turn", () => {
    expect(pickCoachMoment(idle)).toBe("your-turn");
    expect(pickCoachMoment({ ...idle, routeSelected: true })).toBe("route-selected");
    expect(pickCoachMoment({ ...idle, citySelected: true })).toBe("city-selected");
    expect(pickCoachMoment({ ...idle, turnStage: "drawing" })).toBe("second-card");
    expect(pickCoachMoment({ ...idle, finalRound: true })).toBe("final-round");
  });

  it("turns to the trains once the player has claimed a route", () => {
    expect(pickCoachMoment({ ...idle, hasClaimedRoute: true })).toBe("trains");
    expect(pickCoachMoment({ ...idle, hasClaimedRoute: true, routeSelected: true })).toBe("route-selected");
  });

  it("stays quiet when the player cannot act or cannot see their hand", () => {
    expect(pickCoachMoment({ ...idle, canAct: false })).toBeNull();
    expect(pickCoachMoment({ ...idle, privateInfoHidden: true, choosingTickets: true })).toBeNull();
    expect(pickCoachMoment({ ...idle, turnStage: "awaitingHandoff" })).toBeNull();
    expect(pickCoachMoment({ ...idle, phase: "gameOver" })).toBeNull();
  });

  it("has copy for every moment it can pick", () => {
    for (const hint of Object.values(coachHints)) {
      expect(hint.title.length).toBeGreaterThan(0);
      expect(hint.body.length).toBeGreaterThan(0);
    }
  });
});

describe("seen tips", () => {
  beforeEach(() => window.localStorage.clear());

  it("starts with nothing seen and remembers each tip once dismissed", () => {
    expect(readSeenMoments().size).toBe(0);
    markMomentSeen("your-turn");
    expect([...readSeenMoments()]).toEqual(["your-turn"]);
  });

  it("treats a player who finished the old tour as already taught", () => {
    window.localStorage.setItem("hh-tour-seen-v2", "1");
    expect(readSeenMoments().size).toBe(Object.keys(coachHints).length);
  });

  it("turns every tip off, and back on from the guide", () => {
    turnOffTips();
    expect(readSeenMoments().size).toBe(Object.keys(coachHints).length);
    window.localStorage.setItem("hh-tour-seen-v2", "1");
    resetTips();
    expect(readSeenMoments().size).toBe(0);
  });

  it("ignores a corrupted record", () => {
    window.localStorage.setItem("hh-coach-seen-v1", "{not json");
    expect(readSeenMoments().size).toBe(0);
  });
});

describe("completedMoments", () => {
  it("retires nothing for looking: only the player's own moves count", () => {
    expect(completedMoments([], "p1")).toEqual([]);
    expect(completedMoments([{ type: "route_claimed", playerId: "p2" }, { type: "turn_started", playerId: "p1" }], "p1")).toEqual([]);
  });

  it("retires a tip when the player does what it describes", () => {
    expect(completedMoments([{ type: "tickets_kept", playerId: "p1", initial: true }], "p1")).toEqual(["choose-tickets"]);
    expect(completedMoments([{ type: "card_drawn", playerId: "p1" }], "p1")).toEqual(["your-turn"]);
    expect(completedMoments([{ type: "card_drawn", playerId: "p1" }, { type: "card_drawn", playerId: "p1" }], "p1").sort()).toEqual(["second-card", "your-turn"]);
    expect(completedMoments([{ type: "route_claimed", playerId: "p1" }], "p1").sort()).toEqual(["route-selected", "your-turn"]);
    expect(completedMoments([{ type: "station_built", playerId: "p1" }], "p1").sort()).toEqual(["city-selected", "your-turn"]);
  });

  it("gives the trains tip one turn after the first claim, then retires it", () => {
    expect(completedMoments([{ type: "route_claimed", playerId: "p1" }], "p1")).not.toContain("trains");
    expect(completedMoments([{ type: "route_claimed", playerId: "p1" }, { type: "card_drawn", playerId: "p2" }], "p1")).not.toContain("trains");
    expect(completedMoments([{ type: "route_claimed", playerId: "p1" }, { type: "card_drawn", playerId: "p1" }], "p1")).toContain("trains");
  });

  it("does not count a failed tunnel as having claimed a route", () => {
    expect(completedMoments([{ type: "tunnel_failed", playerId: "p1" }], "p1")).toEqual(["your-turn"]);
  });
});
