import { describe, expect, it } from "vitest";
import type { TunnelMomentPhrases } from "@hudson-hustle/game-core";
import { mapWords } from "./mapWords";
import { fillTunnelPhrase, tunnelVerdict } from "./TunnelRevealMoment";

const phrases: TunnelMomentPhrases = {
  title: "{player} 闯这一难",
  paying: "出的是{card}。翻出{card}或{wild}，每张多付一张。",
  spare: "无碍",
  clear: "一路无事，不用多付。",
  paid: "遇妖！多付 {count} 张，过了这一难。",
  failed: "遇妖！还差 {count} 张，付不出，这一难没过。",
  noCards: "牌堆空了，无牌可翻。"
};

describe("fillTunnelPhrase", () => {
  it("fills every blank, a blank used twice included", () => {
    expect(fillTunnelPhrase(phrases.title, { player: "Ava" })).toBe("Ava 闯这一难");
    expect(fillTunnelPhrase(phrases.paying, { card: "袈裟", wild: "七十二变" })).toBe("出的是袈裟。翻出袈裟或七十二变，每张多付一张。");
  });
});

describe("tunnelVerdict", () => {
  it("keeps the usual words for a map that gives none", () => {
    const english = mapWords(undefined);
    expect(english.show(tunnelVerdict({ claimed: true, extraCost: 0 }))).toBe("Clear. No extra cost.");
    expect(english.show(tunnelVerdict({ claimed: true, extraCost: 1 }))).toBe("1 extra card, paid.");
    expect(english.show(tunnelVerdict({ claimed: false, extraCost: 2 }))).toBe("2 extra cards needed. The claim fails.");
  });

  it("says each outcome in the map's words", () => {
    expect(tunnelVerdict({ claimed: true, extraCost: 0 }, phrases)).toBe("一路无事，不用多付。");
    expect(tunnelVerdict({ claimed: true, extraCost: 2 }, phrases)).toBe("遇妖！多付 2 张，过了这一难。");
    expect(tunnelVerdict({ claimed: false, extraCost: 1 }, phrases)).toBe("遇妖！还差 1 张，付不出，这一难没过。");
  });
});
