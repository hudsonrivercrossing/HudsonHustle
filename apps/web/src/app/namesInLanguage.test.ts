import { describe, expect, it } from "vitest";
import { startGame } from "@hudson-hustle/game-core";
import { getHudsonHustleMapByConfigId } from "@hudson-hustle/game-data";
import { gameInLanguage, sentenceInLanguage } from "./namesInLanguage";

const newYork = getHudsonHustleMapByConfigId("v0.5-river-crossings");

describe("sentenceInLanguage", () => {
  it("puts station and bot names in the reader's language and leaves the rest alone", () => {
    expect(sentenceInLanguage("Rip Van Winkle claimed Newark Penn → Newark Airport.", newYork, "zh")).toBe("瑞普·凡·温克尔 claimed 纽瓦克宾州车站 → 纽瓦克机场.");
    expect(sentenceInLanguage("Ada built a station in Hoboken.", newYork, "zh")).toBe("Ada built a station in 霍博肯.");
  });

  it("changes nothing for a reader of the map's own language", () => {
    const text = "Ada claimed Hoboken → Chelsea.";
    expect(sentenceInLanguage(text, newYork, "en")).toBe(text);
  });

  it("says a Chinese map's names in English", () => {
    const xiyou = getHudsonHustleMapByConfigId("xiyou");
    expect(sentenceInLanguage("红孩儿 claimed 长安 → 五行山.", xiyou, "en")).toBe("Red Boy claimed Chang'an → Five Elements Mountain.");
  });
});

describe("gameInLanguage", () => {
  const game = startGame(newYork, { playerNames: ["Ada", "Rip Van Winkle"], seed: 3 });

  it("renames bots for the reader and leaves people, and the game itself, as they were", () => {
    const shown = gameInLanguage(game, newYork, "zh");
    expect(shown.players.map((player) => player.name)).toEqual(["Ada", "瑞普·凡·温克尔"]);
    expect(shown.players[1].hand).toBe(game.players[1].hand);
    expect(shown.routeClaims).toBe(game.routeClaims);
    expect(game.players[1].name).toBe("Rip Van Winkle");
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
});
