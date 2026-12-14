import { ROUTE_POINTS, trainCardColors } from "@hudson-hustle/game-core";
import type { SnapshotMap, SnapshotNames, SnapshotRules, SnapshotStories, SnapshotTickets } from "./config-types.js";

const ROUTE_TYPES = ["normal", "tunnel", "ferry"];
const ROUTE_COLORS: readonly string[] = [...trainCardColors, "gray"];
const MAX_ROUTE_LENGTH = 6;
const NAME_LANGUAGES = ["en", "zh"];
/**
 * The languages a map can be drawn in besides English, which is a map with no `lang`. Each one needs
 * more than a tag: a font subset in fonts.css, and words for the pieces in the web app. Add a value
 * here when those exist.
 */
export const MAP_LANGUAGES: readonly string[] = ["zh-Hans", "ja"];

/**
 * Everything wrong with a map snapshot, as plain sentences; an empty list means it can be played.
 * Snapshots are hand-edited JSON, so nothing about them is taken on trust: a misspelt route type or a
 * ticket to a station that was switched off is reported here instead of surfacing mid-game.
 */
export function findSnapshotProblems(map: SnapshotMap, tickets: SnapshotTickets, rules: SnapshotRules, names?: SnapshotNames, stories?: SnapshotStories): string[] {
  const problems: string[] = [];
  const stationIds = map.stations.map((station) => station.id);
  const activeIds = new Set(map.stations.filter((station) => station.active).map((station) => station.id));

  if (map.lang !== undefined && !MAP_LANGUAGES.includes(map.lang)) {
    problems.push(`map.lang is "${map.lang}"; expected one of ${MAP_LANGUAGES.join(", ")}, or none for English`);
  }

  for (const id of duplicates(stationIds)) {
    problems.push(`station id "${id}" is used more than once`);
  }
  for (const station of map.stations.filter((item) => item.active)) {
    if (station.boardX < 0 || station.boardX > map.board.width || station.boardY < 0 || station.boardY > map.board.height) {
      problems.push(`station "${station.id}" is off the board at ${station.boardX}, ${station.boardY}`);
    }
  }

  for (const id of duplicates(map.routes.map((route) => route.id))) {
    problems.push(`route id "${id}" is used more than once`);
  }
  for (const route of map.routes) {
    const where = `route "${route.id}"`;
    if (!ROUTE_TYPES.includes(route.type)) {
      problems.push(`${where} has type "${route.type}"; expected one of ${ROUTE_TYPES.join(", ")}`);
    }
    if (!ROUTE_COLORS.includes(route.color)) {
      problems.push(`${where} has color "${route.color}"`);
    }
    if (!Number.isInteger(route.length) || route.length < 1 || route.length > MAX_ROUTE_LENGTH) {
      problems.push(`${where} has length ${route.length}; expected 1 to ${MAX_ROUTE_LENGTH}`);
    } else if (rules.routeScoreTable[String(route.length)] === undefined) {
      problems.push(`${where} has length ${route.length}, which the score table does not cover`);
    }
    for (const end of [route.from, route.to]) {
      if (!activeIds.has(end)) {
        problems.push(`${where} ends at "${end}", which is not an active station`);
      }
    }
    if (route.from === route.to) {
      problems.push(`${where} starts and ends at the same station`);
    }
    if (route.locomotiveCost !== undefined && (!Number.isInteger(route.locomotiveCost) || route.locomotiveCost < 0 || route.locomotiveCost > route.length)) {
      problems.push(`${where} needs ${route.locomotiveCost} locomotives for ${route.length} spaces`);
    }
  }

  // The game scores a route from ROUTE_POINTS and never reads this table, so a table that says
  // anything else would be a promise the game does not keep.
  for (const [length, points] of Object.entries(rules.routeScoreTable)) {
    if (ROUTE_POINTS[Number(length)] !== points) {
      problems.push(`rules.routeScoreTable gives ${points} points for length ${length}, but the game scores it ${ROUTE_POINTS[Number(length)] ?? "not at all"}; the table must match ROUTE_POINTS in game-core`);
    }
  }

  const twinGroups = new Map<string, typeof map.routes>();
  const routesByEnds = new Map<string, typeof map.routes>();
  const endsOf = (route: (typeof map.routes)[number]) => [route.from, route.to].sort().join("|");
  for (const route of map.routes) {
    if (route.twinGroup) {
      twinGroups.set(route.twinGroup, [...(twinGroups.get(route.twinGroup) ?? []), route]);
    }
    routesByEnds.set(endsOf(route), [...(routesByEnds.get(endsOf(route)) ?? []), route]);
  }
  for (const [group, routes] of twinGroups) {
    const ends = new Set(routes.map(endsOf));
    if (routes.length !== 2 || ends.size !== 1) {
      problems.push(`twin group "${group}" must be exactly two routes between the same two stations`);
    } else if (routes[0].length !== routes[1].length) {
      problems.push(`twin group "${group}" has routes of length ${routes[0].length} and ${routes[1].length}; twins must be the same length`);
    }
  }
  // The rule that closes one of two parallel routes at a small table finds them by their twin group.
  for (const routes of routesByEnds.values()) {
    if (routes.length > 1 && (!routes[0].twinGroup || routes.some((route) => route.twinGroup !== routes[0].twinGroup))) {
      problems.push(`routes ${routes.map((route) => `"${route.id}"`).join(" and ")} join the same two stations and must share a twinGroup`);
    }
  }

  // Every active station must be reachable from the first: a station with no route, or a group of
  // stations cut off from the rest, makes tickets no one can complete.
  const reached = new Set<string>();
  const queue = [...activeIds].slice(0, 1);
  while (queue.length > 0) {
    const current = queue.pop()!;
    if (reached.has(current)) continue;
    reached.add(current);
    for (const route of map.routes) {
      if (route.from === current) queue.push(route.to);
      if (route.to === current) queue.push(route.from);
    }
  }
  for (const id of activeIds) {
    if (!reached.has(id)) {
      problems.push(`station "${id}" cannot be reached from "${[...activeIds][0]}"`);
    }
  }

  const allTickets = [...tickets.long, ...tickets.regular];
  for (const id of duplicates(allTickets.map((ticket) => ticket.id))) {
    problems.push(`ticket id "${id}" is used more than once`);
  }
  for (const ticket of allTickets) {
    for (const end of [ticket.from, ticket.to]) {
      if (!activeIds.has(end)) {
        problems.push(`ticket "${ticket.id}" names "${end}", which is not an active station`);
      }
    }
    if (ticket.from === ticket.to || !Number.isInteger(ticket.points) || ticket.points < 1) {
      problems.push(`ticket "${ticket.id}" needs two different stations and a whole number of points`);
    }
  }

  for (const [key, value] of Object.entries({ trainsPerPlayer: rules.trainsPerPlayer, stationsPerPlayer: rules.stationsPerPlayer })) {
    if (!Number.isInteger(value) || value < 0) {
      problems.push(`rules.${key} is ${value}`);
    }
  }

  for (const [id, byLanguage] of Object.entries(names?.stations ?? {})) {
    if (!stationIds.includes(id)) {
      problems.push(`names.json names "${id}", which is not a station`);
    }
    for (const [language, translation] of Object.entries(byLanguage)) {
      if (!NAME_LANGUAGES.includes(language) || !translation?.name?.trim()) {
        problems.push(`names.json gives station "${id}" no usable name in "${language}"`);
      }
    }
  }
  for (const [language, name] of Object.entries(names?.map ?? {})) {
    if (!NAME_LANGUAGES.includes(language) || !name?.trim()) {
      problems.push(`names.json gives the map no usable name in "${language}"`);
    }
  }

  // A story for something the map does not have is a typo waiting to be noticed; so is an empty one.
  const storied: Array<[string, Record<string, Partial<Record<string, { story?: string; quote?: { text: string }; record?: Array<{ label: string; text: string }> }>>> | undefined, string[]]> = [
    ["station", stories?.stations, stationIds],
    ["route", stories?.routes, map.routes.map((route) => route.id)],
    ["ticket", stories?.tickets, [...tickets.long, ...tickets.regular].map((ticket) => ticket.id)]
  ];
  for (const [kind, byId, ids] of storied) {
    for (const [id, byLanguage] of Object.entries(byId ?? {})) {
      if (!ids.includes(id)) {
        problems.push(`stories.json has a story for "${id}", which is not a ${kind}`);
      }
      for (const [language, text] of Object.entries(byLanguage)) {
        const empty =
          (text?.story !== undefined && !text.story.trim()) ||
          (text?.quote !== undefined && !text.quote.text?.trim()) ||
          (text?.record ?? []).some((row) => !row.label?.trim() || !row.text?.trim());
        if (!NAME_LANGUAGES.includes(language) || !text || empty) {
          problems.push(`stories.json gives ${kind} "${id}" an unusable text in "${language}"`);
        }
      }
    }
  }

  return problems;
}

function duplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const value of values) {
    (seen.has(value) ? repeated : seen).add(value);
  }
  return [...repeated];
}
