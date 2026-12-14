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
