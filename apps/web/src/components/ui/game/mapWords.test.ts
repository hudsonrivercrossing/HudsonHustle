import { describe, expect, it } from "vitest";
import { mapWords, tableWords } from "./mapWords";

describe("the words of a map", () => {
  it("are the usual ones when the map gives none", () => {
    const words = mapWords(undefined);
    expect(words.card("crimson")).toBe("Crimson");
    expect(words.card("locomotive")).toBe("Wild");
    expect(words.cardFace("locomotive")).toBe("Wild");
    expect(`${3} ${words.train(3)}`).toBe("3 trains");
    expect(`${1} ${words.ticket(1)}`).toBe("1 ticket");
    // The card's face says "Wild", so the sentences call it that too.
    expect(words.reword("Locomotives count as any color.")).toBe("Wild cards count as any color.");
    expect(words.reword("You hold 2 crimson and 1 locomotive.")).toBe("You hold 2 crimson and 1 wild card.");
    expect(`${2} ${words.locomotive(2)}`).toBe("2 wild cards");
  });

  it("uses a map's word for one and for many", () => {
    const words = mapWords({ train: "骆驼", ticket: "过所", station: "邸店", locomotive: "萨保", cards: { ivory: "丝绢" } });
    expect(words.train(1)).toBe("骆驼");
    expect(words.train(26)).toBe("骆驼");
    expect(words.station(3)).toBe("邸店");
    expect(words.card("ivory")).toBe("丝绢");
    expect(words.cardFace("locomotive")).toBe("萨保");
  });

  it("keeps the usual word for anything the map leaves out", () => {
    const words = mapWords({ train: "骆驼" });
    expect(words.card("crimson")).toBe("Crimson");
    expect(words.cardFace("locomotive")).toBe("Wild");
    expect(words.ticket(2)).toBe("tickets");
  });

  it("says a usual sentence in the map's words", () => {
    const words = mapWords({ train: "骆驼", ticket: "过所", station: "邸店", locomotive: "萨保", cards: { crimson: "胡锦" } });
    expect(words.reword("You hold 2 crimson and 1 locomotive.")).toBe("You hold 2 胡锦 and 1 萨保.");
    expect(words.reword("This route needs 4 trains and you have 3 left.")).toBe("This route needs 4 骆驼 and you have 3 left.");
  });

  it("says a sentence with blanks in the map's words, as it always has", () => {
    const words = mapWords({ train: "骆驼", ticket: "过所", station: "邸店", locomotive: "萨保", cards: { crimson: "胡锦" } });
    expect(words.say("notEnoughOfColor", { count: 2, color: "crimson", locomotives: 1 })).toBe("Not enough cards yet. You hold 2 胡锦 and 1 萨保.");
    expect(words.say("needsTrains", { needed: 4, left: 3 })).toBe("This route needs 4 骆驼 and you have 3 left.");
    expect(words.say("routeCost", { length: 2, color: "amber", locomotives: 0 })).toBe("Costs 2 amber cards. 萨保 count as any color.");
    expect(words.say("routeCost", { length: 2, color: "crimson", locomotives: 1 })).toBe("Costs 2 胡锦 cards, at least 1 萨保 among them.");
    expect(words.say("builtStation", { player: "Ada", city: "Samarkand" })).toBe("Ada built a 邸店 in Samarkand.");
    expect(words.say("cityOnBoard", { city: "Samarkand", built: true })).toBe("Samarkand 邸店, 邸店 built");
    expect(words.say("keepTickets", { count: 1 })).toBe("Keep 1 过所");
    expect(words.say("replayTookFaceUp", { player: "Ada", card: "locomotive" })).toBe("Ada took a face-up 萨保.");
    expect(words.say("claimWith", { card: "crimson" })).toBe("Claim 胡锦");
    expect(words.say("claimWith", { card: "amber" })).toBe("Claim Amber");
    expect(words.say("tunnelRule", {})).toBe("Three cards are turned over when you claim. Each one in your color, and each 萨保 card, costs one more card.");
    // A name is a name: a player called after a piece is not renamed with it.
    expect(words.say("turnOf", { player: "Train Station" })).toBe("Train Station's turn");
  });

  it("renames the station a player builds, not the two stations a ticket joins", () => {
    const words = mapWords({ ticket: "过所", station: "邸店" });
    expect(words.reword("Connect a ticket's two stations to score it.")).toBe("Connect a 过所's two stations to score it.");
    expect(words.reword("A station borrows a rival's route")).toBe("A 邸店 borrows a rival's route");
    expect(words.reword("Stations cost one, two, then three cards.")).toBe("邸店 cost one, two, then three cards.");
    expect(words.reword("Unused stations: +4 each.")).toBe("Unused 邸店: +4 each.");
  });

  it("reads a table in the reader's language, with a map's own words only when they are in that language", () => {
    const xiyou = { lang: "zh-Hans", vocabulary: { train: "脚力", ticket: "通关文牒" }, typeLabelOverrides: { tunnel: "劫难" } };
    expect(tableWords(xiyou, "zh").reword("Draw tickets")).toBe("抽通关文牒");
    expect(tableWords(xiyou, "en").reword("Draw tickets")).toBe("Draw tickets");
    expect(tableWords(xiyou, "en").train(2)).toBe("trains");
    const harbor = { vocabulary: undefined };
    expect(tableWords(harbor, "zh").reword("Draw tickets")).toBe("抽车票");
    expect(tableWords(harbor, "en").reword("Draw tickets")).toBe("Draw tickets");
  });
});
