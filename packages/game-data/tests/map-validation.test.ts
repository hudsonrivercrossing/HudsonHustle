import path from "node:path";
import { describe, expect, it } from "vitest";
import { ROUTE_POINTS, type MapConfig, type RouteDef } from "@hudson-hustle/game-core";
import { MAP_LANGUAGES, findSnapshotProblems, hudsonHustleConfigRegistry, routeSpaces } from "../src";
import type { SnapshotMap, SnapshotMapRoute, SnapshotRules } from "../src";

const berlin = hudsonHustleConfigRegistry.berlin;

function problems(map: SnapshotMap, rules: SnapshotRules = berlin.rules): string[] {
  return findSnapshotProblems(map, berlin.tickets, rules, berlin.names);
}

function withRoutes(change: (routes: SnapshotMapRoute[]) => SnapshotMapRoute[]): SnapshotMap {
  return { ...berlin.map, routes: change(berlin.map.routes.map((route) => ({ ...route }))) };
}

describe("what a map snapshot is checked for", () => {
  it("finds nothing wrong with any registered map", () => {
    for (const bundle of Object.values(hudsonHustleConfigRegistry)) {
      expect(findSnapshotProblems(bundle.map, bundle.tickets, bundle.rules, bundle.names, bundle.stories), bundle.configId).toEqual([]);
    }
  });

  it("reports a score table that differs from the points the game gives", () => {
    expect(problems(berlin.map, { ...berlin.rules, routeScoreTable: { ...berlin.rules.routeScoreTable, "6": 18 } })).toEqual([
      `rules.routeScoreTable gives 18 points for length 6, but the game scores it ${ROUTE_POINTS[6]}; the table must match ROUTE_POINTS in game-core`
    ]);
    expect(problems(berlin.map, { ...berlin.rules, routeScoreTable: { ...berlin.rules.routeScoreTable, "7": 21 } })).toEqual([
      "rules.routeScoreTable gives 21 points for length 7, but the game scores it not at all; the table must match ROUTE_POINTS in game-core"
    ]);
  });

  it("reports a station no route reaches, and a group of stations cut off from the rest", () => {
    const first = berlin.map.stations.find((station) => station.active)!.id;
    const lonely = { ...berlin.map.stations.find((station) => station.active)!, id: "nowhere" };
    expect(problems({ ...berlin.map, stations: [...berlin.map.stations, lonely] })).toEqual([`station "nowhere" cannot be reached from "${first}"`]);

    const pair = { ...lonely, id: "elsewhere" };
    const between: SnapshotMapRoute = { ...berlin.map.routes[0], id: "nowhere-elsewhere", from: "nowhere", to: "elsewhere", twinGroup: undefined };
    expect(problems({ ...berlin.map, stations: [...berlin.map.stations, lonely, pair], routes: [...berlin.map.routes, between] })).toEqual([
      `station "nowhere" cannot be reached from "${first}"`,
      `station "elsewhere" cannot be reached from "${first}"`
    ]);
  });

  it("reports two routes between the same stations that are not twins", () => {
    const single = berlin.map.routes.find((route) => !route.twinGroup)!;
    const copy = { ...single, id: `${single.id}-again`, from: single.to, to: single.from };
    expect(problems(withRoutes((routes) => [...routes, copy]))).toEqual([`routes "${single.id}" and "${copy.id}" join the same two stations and must share a twinGroup`]);
  });

  it("reports twins of different lengths", () => {
    const twin = Object.values(hudsonHustleConfigRegistry)
      .flatMap((bundle) => bundle.map.routes.map((route) => ({ bundle, route })))
      .find(({ route }) => route.twinGroup);
    // If no map has a twin pair any more, build one instead of passing by finding nothing.
    expect(twin).toBeDefined();
    const { bundle, route } = twin!;
    const other = route.length === 1 ? 2 : route.length - 1;
    const map = { ...bundle.map, routes: bundle.map.routes.map((item) => (item.id === route.id ? { ...item, length: other, locomotiveCost: undefined } : item)) };
    const partner = bundle.map.routes.find((item) => item.twinGroup === route.twinGroup && item.id !== route.id)!;
    const lengths = bundle.map.routes.indexOf(route) < bundle.map.routes.indexOf(partner) ? [other, partner.length] : [partner.length, other];
    expect(findSnapshotProblems(map, bundle.tickets, bundle.rules, bundle.names, bundle.stories)).toEqual([
      `twin group "${route.twinGroup}" has routes of length ${lengths[0]} and ${lengths[1]}; twins must be the same length`
    ]);
  });

  it("reports a language the code has no fonts or words for", () => {
    expect(problems({ ...berlin.map, lang: "zh-Hant" })).toEqual([`map.lang is "zh-Hant"; expected one of ${MAP_LANGUAGES.join(", ")}, or none for English`]);
    for (const lang of MAP_LANGUAGES) {
      expect(problems({ ...berlin.map, lang })).toEqual([]);
    }
  });
});

describe("the map source scripts' space length", () => {
  it("is what the board draws for a straight route", async () => {
    // scripts/config/lib/space-length.mjs decides how many spaces a route gets before the map exists;
    // board-geometry.ts draws them. This holds the script's copy of the sums to the real ones.
    const lib = path.resolve(__dirname, "../../../scripts/config/lib/space-length.mjs");
    const { spaceLength } = (await import(/* @vite-ignore */ lib)) as { spaceLength: (total: number, count: number, bent: boolean) => number };
    for (const total of [90, 140, 200, 260, 340, 480]) {
      for (let count = 1; count <= 6; count += 1) {
        const config = { cities: [{ id: "a", name: "A", x: 0, y: 0 }, { id: "b", name: "B", x: total, y: 0 }] } as unknown as MapConfig;
        const route = { id: "a-b", from: "a", to: "b", length: count, color: "gray", type: "normal" } as RouteDef;
        const drawn = routeSpaces(route, config)[0].length;
        // The board never draws a space shorter than 16; the script's number may go below that.
        expect(drawn, `${total} units in ${count} spaces`).toBeCloseTo(Math.max(16, spaceLength(total, count, false)), 9);
      }
    }
  });
});
