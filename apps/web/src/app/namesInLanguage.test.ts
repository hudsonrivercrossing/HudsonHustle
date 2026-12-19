import { describe, expect, it } from "vitest";
import { startGame } from "@hudson-hustle/game-core";
import { getHudsonHustleMapByConfigId } from "@hudson-hustle/game-data";
import { gameInLanguage } from "./namesInLanguage";

const newYork = getHudsonHustleMapByConfigId("v0.5-river-crossings");

describe("gameInLanguage", () => {
  const game = startGame(newYork, { playerNames: ["Ada", "Van Winkle"], seed: 3 });

  it("renames bots for the reader and leaves people, and the game itself, as they were", () => {
    const shown = gameInLanguage(game, newYork, "zh");
    expect(shown.players.map((player) => player.name)).toEqual(["Ada", "瑞普"]);
    expect(shown.players[1].hand).toBe(game.players[1].hand);
    expect(shown.routeClaims).toBe(game.routeClaims);
    expect(game.players[1].name).toBe("Van Winkle");
  });

  it("returns the same game when there is nothing to rename", () => {
    expect(gameInLanguage(game, newYork, "en")).toBe(game);
  });

  it("shows a ticket in a hand with its story in the reader's language", () => {
    const map = getHudsonHustleMapByConfigId("xiyou");
    const game = startGame(map, { playerNames: ["Ada", "Ben"], seed: 3 });
    const dealt = game.players[0].pendingTickets[0];
    const shown = gameInLanguage(game, map, "en").players[0].pendingTickets[0];
    expect(dealt.story).toMatch(/[\u4e00-\u9fff]/);
    expect(shown.id).toBe(dealt.id);
    expect(shown.story).not.toMatch(/[\u4e00-\u9fff]/);
    expect(gameInLanguage(game, map, "zh").players[0].pendingTickets[0].story).toBe(dealt.story);
  });

  it("shows whose ticket it is under the name the reader's language writes", () => {
    const map = getHudsonHustleMapByConfigId("sanguo");
    const game = startGame(map, { playerNames: ["Ada", "Ben"], seed: 3 });
    const dealt = game.players[0].pendingTickets[0];
    const shown = gameInLanguage(game, map, "en").players[0].pendingTickets[0];
    expect(dealt.person).toMatch(/[\u4e00-\u9fff]/);
    expect(shown.person).toMatch(/^[A-Za-zü ]+$/);
    expect(gameInLanguage(game, map, "zh").players[0].pendingTickets[0].person).toBe(dealt.person);
  });
});
