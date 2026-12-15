import { describe, expect, it } from "vitest";
import { FINAL_ROUND_TRAINS, ROUTE_POINTS, TUNNEL_REVEAL_COUNT, TWIN_ROUTES_SHARED_UP_TO_PLAYERS, minimumTicketsToKeep } from "@hudson-hustle/game-core";
import { getHudsonHustleMapByConfigId, hudsonHustleMap, hudsonHustleReleasedConfigs } from "@hudson-hustle/game-data";
import { guideContent, type GuideNumbers } from "./guideContent";

const numbers: GuideNumbers = {
  trains: hudsonHustleMap.settings.trainsPerPlayer,
  stations: hudsonHustleMap.settings.stationsPerPlayer,
  stationValue: hudsonHustleMap.settings.stationValue,
  longestBonus: hudsonHustleMap.settings.longestRouteBonus,
  routePoints: Object.entries(ROUTE_POINTS).map(([length, points]) => ({ length: Number(length), points }))
};

describe("the rulebook", () => {
  const english = guideContent("en", numbers);
  const chinese = guideContent("zh", numbers);

  it("has the same sections, in the same order, in both languages", () => {
    expect(chinese.sections.map((section) => section.id)).toEqual(english.sections.map((section) => section.id));
    for (const [index, section] of english.sections.entries()) {
      expect(chinese.sections[index].points.length).toBe(section.points.length);
    }
  });

  it("is written in the language asked for", () => {
    const englishText = english.sections.flatMap((section) => [section.title, section.lead, ...section.points]).join(" ");
    const chineseText = chinese.sections.flatMap((section) => [section.title, section.lead, ...section.points]).join(" ");
    expect(/[一-鿿]/.test(englishText)).toBe(false);
    // The game's name is the only Latin word the Chinese text keeps.
    expect(chineseText.replace(/Hudson Hustle/g, "")).not.toMatch(/[A-Za-z]{3}/);
  });

  it("takes its numbers from the rules, not from its own text", () => {
    const other = guideContent("en", { ...numbers, trains: 36, stationValue: 5, longestBonus: 12 });
    const text = other.sections.flatMap((section) => section.points).join(" ");
    expect(text).toContain("36 trains");
    expect(text).toContain("scores 5 points");
    expect(text).toContain("scores 12 more");
    const table = english.sections.find((section) => section.table)!.table!;
    expect(table.rows).toEqual(Object.entries(ROUTE_POINTS).map(([length, points]) => [length, String(points)]));
  });

  // Some rules are written out as words in the rulebook, the score guide and the table's hints
  // ("two trains or fewer", "Three cards are turned over", "+4 each"). If a rule changes, this
  // fails so the sentences are changed with it.
  it("spells out the same numbers the rules use", () => {
    expect(FINAL_ROUND_TRAINS).toBe(2);
    expect(TUNNEL_REVEAL_COUNT).toBe(3);
    expect(TWIN_ROUTES_SHARED_UP_TO_PLAYERS).toBe(3);
    expect([minimumTicketsToKeep("initialTickets"), minimumTicketsToKeep("ticketChoice")]).toEqual([2, 1]);
    for (const { configId } of hudsonHustleReleasedConfigs) {
      const { stationValue, longestRouteBonus } = getHudsonHustleMapByConfigId(configId).settings;
      expect([configId, stationValue, longestRouteBonus]).toEqual([configId, 4, 10]);
    }
  });
});
