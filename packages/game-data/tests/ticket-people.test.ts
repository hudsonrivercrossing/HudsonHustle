import { describe, expect, it } from "vitest";
import { getHudsonHustleMapByConfigId, mapInLanguage } from "../src";

// The Three Kingdoms map prints on each ticket whose ticket it is. A ticket without a name, or one
// whose name is still Chinese for an English reader, would be a seal that is blank or unreadable.
describe("the people on the Three Kingdoms tickets", () => {
  const map = getHudsonHustleMapByConfigId("sanguo");

  it("names a person on every ticket", () => {
    expect(map.tickets.filter((ticket) => !ticket.person).map((ticket) => ticket.id)).toEqual([]);
  });

  it("writes every name in Latin letters for an English reader, and leaves the Chinese as it is", () => {
    const english = mapInLanguage(map, "en");
    expect(english.tickets.filter((ticket) => !ticket.person || /[\u2e80-\u9fff]/.test(ticket.person)).map((ticket) => ticket.id)).toEqual([]);
    expect(mapInLanguage(map, "zh").tickets.map((ticket) => ticket.person)).toEqual(map.tickets.map((ticket) => ticket.person));
  });

  it("gives one person one name across their tickets", () => {
    const english = mapInLanguage(map, "en");
    const names = new Map<string, Set<string>>();
    map.tickets.forEach((ticket, index) => {
      names.set(ticket.person!, (names.get(ticket.person!) ?? new Set()).add(english.tickets[index].person!));
    });
    expect([...names].filter(([, written]) => written.size !== 1).map(([name]) => name)).toEqual([]);
  });
});
