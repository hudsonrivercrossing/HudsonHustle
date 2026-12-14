import { describe, expect, it } from "vitest";
import { ROUTE_POINTS } from "@hudson-hustle/game-core";
import { hudsonHustleMap } from "@hudson-hustle/game-data";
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
});
