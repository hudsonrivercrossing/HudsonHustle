// The China map, written once as tables and turned into the snapshot's map.json and tickets.json.
//   node scripts/config/china-map-source.mjs
// The basemap is the standard outline of China in one projection, never stretched, so a station sits
// where its city is on that sheet: `project` turns longitude and latitude into board units, and each
// station is then placed by hand a few units away from that point to leave room for names and routes
// (`realX`, `realY` keep the true point). Hong Kong and Macau are 15 units apart on the sheet and are
// pushed out to sea; the basemap draws a leader line from each back to its real place.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(rootDir, "configs/hudson-hustle/releases/china");

export const board = { width: 1200, height: 900, padX: 60, padY: 60 };

// Albers equal-area conic, the usual projection for a landscape map of China:
// standard parallels 25°N and 47°N, central meridian 105°E.
const RAD = Math.PI / 180;
const EARTH_KM = 6371;
const PHI1 = 25 * RAD;
const PHI2 = 47 * RAD;
const LAMBDA0 = 105 * RAD;
const N = (Math.sin(PHI1) + Math.sin(PHI2)) / 2;
const C = Math.cos(PHI1) ** 2 + 2 * N * Math.sin(PHI1);
const rho = (phi) => (EARTH_KM * Math.sqrt(C - 2 * N * Math.sin(phi))) / N;
const RHO0 = rho(36 * RAD);
/** Kilometres per board unit, and where 105°E 36°N lands on the board. */
export const KM_PER_UNIT = 4.55;
export const ORIGIN = { x: 600, y: 458 };

/** Board position of a point on the Earth. */
export function project(lon, lat) {
  const theta = N * (lon * RAD - LAMBDA0);
  const r = rho(lat * RAD);
  return { x: ORIGIN.x + (r * Math.sin(theta)) / KM_PER_UNIT, y: ORIGIN.y - (RHO0 - r * Math.cos(theta)) / KM_PER_UNIT };
}

// id, name, tier, lon, lat, board x/y, label dx/dy/anchor
const S = (id, name, tier, lon, lat, x, y, dx, dy, anchor) => {
  const real = project(lon, lat);
  return { id, name, tier, lon, lat, x, y, realX: Math.round(real.x), realY: Math.round(real.y), dx, dy, anchor };
};
export const stations = [
  // North-east and north
  S("harbin", "哈尔滨", "anchor", 126.63, 45.75, 964, 176, 16, 6, "start"),
  S("shenyang", "沈阳", "first-ring", 123.43, 41.8, 929, 283, 16, 6, "start"),
  S("beijing", "北京", "anchor", 116.4, 39.9, 812, 334, -6, -18, "end"),
  S("hohhot", "呼和浩特", "first-ring", 111.75, 40.84, 704, 322, 30, 34, "middle"),
  S("taiyuan", "太原", "first-ring", 112.55, 37.87, 730, 410, -16, 6, "end"),
  S("jinan", "济南", "first-ring", 117.0, 36.65, 849, 439, 16, 16, "start"),
  // Centre and east
  S("zhengzhou", "郑州", "anchor", 113.65, 34.75, 776, 478, 14, -12, "start"),
  S("xian", "西安", "anchor", 108.94, 34.34, 668, 502, 18, 20, "start"),
  S("wuhan", "武汉", "anchor", 114.3, 30.59, 788, 586, -14, -12, "end"),
  S("changsha", "长沙", "first-ring", 112.94, 28.23, 766, 648, -14, -10, "end"),
  S("nanjing", "南京", "first-ring", 118.8, 32.06, 888, 544, 12, -18, "start"),
  S("shanghai", "上海", "anchor", 121.47, 31.23, 950, 550, 16, 6, "start"),
  S("fuzhou", "福州", "first-ring", 119.3, 26.08, 912, 682, -14, -12, "end"),
  // West
  S("lanzhou", "兰州", "anchor", 103.83, 36.06, 566, 452, -16, 32, "end"),
  S("xining", "西宁", "first-ring", 101.78, 36.62, 504, 444, -4, 30, "end"),
  S("urumqi", "乌鲁木齐", "anchor", 87.62, 43.83, 298, 237, 0, -20, "middle"),
  S("kashgar", "喀什", "other", 75.99, 39.47, 70, 294, 0, -20, "middle"),
  S("dunhuang", "敦煌", "other", 94.66, 40.14, 410, 339, 16, -18, "start"),
  S("golmud", "格尔木", "other", 94.9, 36.4, 394, 448, 16, -14, "start"),
  S("lhasa", "拉萨", "anchor", 91.13, 29.65, 310, 595, -16, 6, "end"),
  // South-west
  S("chengdu", "成都", "anchor", 104.07, 30.67, 571, 588, -14, -12, "end"),
  S("chongqing", "重庆", "first-ring", 106.55, 29.56, 641, 604, 12, -18, "start"),
  S("guiyang", "贵阳", "first-ring", 106.71, 26.58, 637, 712, 0, 32, "middle"),
  S("kunming", "昆明", "first-ring", 102.71, 25.04, 530, 736, -16, 24, "end"),
  S("nanning", "南宁", "first-ring", 108.32, 22.82, 675, 786, 0, 32, "middle"),
  // South coast and the islands
  S("guangzhou", "广州", "anchor", 113.26, 23.13, 785, 756, 26, 8, "start"),
  S("hongkong", "香港", "anchor", 114.17, 22.3, 835, 793, 14, 22, "start"),
  S("macau", "澳门", "other", 113.55, 22.19, 771, 817, 10, 30, "end"),
  S("haikou", "海口", "first-ring", 110.33, 20.03, 720, 858, -16, 6, "end"),
  S("taipei", "台北", "anchor", 121.56, 25.04, 967, 699, 16, 6, "start")
];

// from, to, length, colour, type, options: { twin, suffix, bend, via, loco }
// `bend` bows the route sideways by that many board units (positive is to the left of travel);
// `via` gives exact waypoints instead, as [lon, lat] of a real place or { x, y } on the board.
const R = (from, to, length, color, type = "normal", options = {}) => ({ from, to, length, color, type, ...options });
export const routes = [
  // North-east and north
  R("harbin", "shenyang", 2, "obsidian"),
  R("harbin", "hohhot", 6, "gray"),
  R("dunhuang", "hohhot", 6, "rose"),
  R("shenyang", "beijing", 2, "violet"),
  R("shenyang", "jinan", 3, "gray", "ferry", { loco: 2, via: [[121.62, 38.91], [121.4, 37.5]] }),
  R("beijing", "hohhot", 2, "ivory"),
  R("beijing", "taiyuan", 2, "crimson"),
  R("beijing", "jinan", 2, "amber"),
  R("beijing", "zhengzhou", 3, "cobalt"),
  R("hohhot", "lanzhou", 4, "emerald"),
  R("taiyuan", "xian", 2, "rose"),
  // Centre and east
  R("jinan", "nanjing", 2, "obsidian"),
  R("zhengzhou", "xian", 2, "emerald"),
  R("zhengzhou", "wuhan", 2, "violet"),
  R("nanjing", "shanghai", 1, "emerald", "normal", { twin: "nanjing-shanghai", bend: 9, suffix: "a" }),
  R("nanjing", "shanghai", 1, "cobalt", "normal", { twin: "nanjing-shanghai", bend: -9, suffix: "b" }),
  R("nanjing", "wuhan", 2, "rose"),
  R("wuhan", "changsha", 1, "gray", "normal", { twin: "wuhan-changsha", bend: 9, suffix: "a" }),
  R("wuhan", "changsha", 1, "emerald", "normal", { twin: "wuhan-changsha", bend: -9, suffix: "b" }),
  R("wuhan", "chongqing", 3, "ivory", "tunnel"),
  R("shanghai", "fuzhou", 2, "crimson", "normal", { bend: -12 }),
  R("changsha", "guangzhou", 2, "cobalt"),
  R("changsha", "guiyang", 2, "violet"),
  R("fuzhou", "guangzhou", 3, "violet"),
  // West
  R("lanzhou", "xian", 2, "cobalt", "normal", { twin: "lanzhou-xian", bend: 10, suffix: "a" }),
  R("lanzhou", "xian", 2, "amber", "normal", { twin: "lanzhou-xian", bend: -10, suffix: "b" }),
  R("xining", "lanzhou", 1, "gray", "normal", { twin: "xining-lanzhou", bend: 9, suffix: "a" }),
  R("xining", "lanzhou", 1, "violet", "normal", { twin: "xining-lanzhou", bend: -9, suffix: "b" }),
  R("golmud", "xining", 2, "emerald"),
  R("dunhuang", "lanzhou", 4, "obsidian"),
  R("dunhuang", "golmud", 2, "ivory"),
  R("urumqi", "dunhuang", 3, "crimson"),
  R("urumqi", "kashgar", 5, "amber", "normal", { bend: 38 }),
  R("kashgar", "golmud", 6, "gray", "normal", { via: [[77.24, 38.41], [79.92, 37.11], [85.53, 38.14], [88.17, 39.02]] }),
  R("golmud", "lhasa", 3, "amber", "tunnel"),
  R("chengdu", "lhasa", 5, "crimson", "tunnel"),
  R("kunming", "lhasa", 5, "cobalt", "tunnel"),
  // South-west
  R("chengdu", "xian", 2, "violet", "tunnel", { twin: "chengdu-xian", bend: 10, suffix: "a" }),
  R("chengdu", "xian", 2, "ivory", "tunnel", { twin: "chengdu-xian", bend: -10, suffix: "b" }),
  R("chengdu", "chongqing", 1, "amber", "normal", { twin: "chengdu-chongqing", bend: 9, suffix: "a" }),
  R("chengdu", "chongqing", 1, "cobalt", "normal", { twin: "chengdu-chongqing", bend: -9, suffix: "b" }),
  R("chengdu", "kunming", 3, "emerald", "tunnel"),
  R("chongqing", "guiyang", 2, "emerald", "tunnel"),
  R("guiyang", "kunming", 2, "crimson", "tunnel"),
  R("guiyang", "guangzhou", 3, "obsidian", "tunnel"),
  R("nanning", "kunming", 3, "obsidian", "tunnel"),
  R("nanning", "guangzhou", 2, "ivory"),
  // The sea
  R("guangzhou", "hongkong", 1, "gray"),
  R("guangzhou", "macau", 1, "gray"),
  R("hongkong", "macau", 1, "gray", "ferry", { loco: 1, bend: -12 }),
  R("guangzhou", "haikou", 2, "rose", "ferry", { loco: 1, via: [[110.36, 21.27]] }),
  R("hongkong", "haikou", 2, "violet", "ferry", { loco: 1, bend: 30 }),
  R("fuzhou", "taipei", 2, "rose", "ferry", { loco: 1, via: [{ x: 934, y: 648 }, { x: 954, y: 632 }, { x: 970, y: 652 }] }),
  R("taipei", "shanghai", 3, "amber", "ferry", { loco: 2, bend: -18 }),
  R("taipei", "hongkong", 3, "gray", "ferry", { loco: 2 })
];

const stationById = new Map(stations.map((station) => [station.id, station]));

function waypointsFor(route) {
  if (route.via) {
    return route.via.map((point) => {
      const { x, y } = Array.isArray(point) ? project(point[0], point[1]) : point;
      return { x: Math.round(x), y: Math.round(y) };
    });
  }
  if (!route.bend) return [];
  const a = stationById.get(route.from);
  const b = stationById.get(route.to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const nx = dy / length;
  const ny = -dx / length;
  return [0.25, 0.5, 0.75].map((t) => {
    const lift = route.bend * (1 - (2 * t - 1) ** 2 * 0.55);
    return { x: Math.round(a.x + dx * t + nx * lift), y: Math.round(a.y + dy * t + ny * lift) };
  });
}

export function buildMap() {
  return {
    schemaVersion: 1,
    mapId: "china-v1",
    name: "中国 · 万里山河",
    board,
    typeLabelOverrides: { ferry: "跨海通道", tunnel: "高原隧道" },
    stations: stations.map((station) => ({
      id: station.id,
      name: station.name,
      label: station.name,
      active: true,
      tier: station.tier,
      lat: station.lat,
      lon: station.lon,
      boardX: station.x,
      boardY: station.y,
      labelDx: station.dx,
      labelDy: station.dy,
      labelAnchor: station.anchor
    })),
    routes: routes.map((route) => ({
      id: `${route.from}-${route.to}${route.suffix ? `-${route.suffix}` : ""}`,
      from: route.from,
      to: route.to,
      length: route.length,
      color: route.color,
      type: route.type,
      ...(route.loco !== undefined ? { locomotiveCost: route.loco } : {}),
      ...(route.twin ? { twinGroup: route.twin } : {}),
      waypoints: waypointsFor(route)
    }))
  };
}

// A ticket is worth the fewest spaces that connect its two stations, so the deck follows the board
// whenever a route length changes. No ticket joins two stations that share a route.
const T = (from, to) => ({ from, to });
export const longTickets = [
  T("kashgar", "taipei"),
  T("harbin", "kashgar"),
  T("urumqi", "taipei"),
  T("urumqi", "haikou"),
  T("harbin", "lhasa"),
  T("harbin", "haikou"),
  T("fuzhou", "dunhuang"),
  T("shenyang", "lhasa")
];
export const regularTickets = [
  T("beijing", "guangzhou"),
  T("harbin", "taipei"),
  T("beijing", "kunming"),
  T("beijing", "lhasa"),
  T("beijing", "taipei"),
  T("beijing", "haikou"),
  T("harbin", "shanghai"),
  T("harbin", "wuhan"),
  T("harbin", "lanzhou"),
  T("shenyang", "guangzhou"),
  T("shenyang", "haikou"),
  T("shenyang", "taipei"),
  T("hohhot", "wuhan"),
  T("hohhot", "kunming"),
  T("taiyuan", "shanghai"),
  T("taiyuan", "guiyang"),
  T("jinan", "guangzhou"),
  T("jinan", "chengdu"),
  T("jinan", "haikou"),
  T("zhengzhou", "kunming"),
  T("zhengzhou", "macau"),
  T("zhengzhou", "taipei"),
  T("xian", "haikou"),
  T("xian", "urumqi"),
  T("xian", "taipei"),
  T("wuhan", "lhasa"),
  T("wuhan", "golmud"),
  T("changsha", "lanzhou"),
  T("changsha", "golmud"),
  T("nanjing", "kunming"),
  T("nanjing", "golmud"),
  T("nanjing", "haikou"),
  T("shanghai", "chengdu"),
  T("shanghai", "haikou"),
  T("shanghai", "xining"),
  T("fuzhou", "chongqing"),
  T("fuzhou", "lanzhou"),
  T("lanzhou", "kashgar"),
  T("lanzhou", "taipei"),
  T("xining", "kunming"),
  T("dunhuang", "guangzhou"),
  T("dunhuang", "kunming"),
  T("golmud", "guiyang"),
  T("chengdu", "taipei"),
  T("chengdu", "macau"),
  T("chengdu", "haikou"),
  T("taiyuan", "taipei"),
  T("kunming", "taipei"),
  T("lhasa", "guangzhou"),
  T("kashgar", "xian"),
  T("chongqing", "haikou"),
  T("zhengzhou", "urumqi"),
  T("guiyang", "taipei")
];

/** The fewest spaces, and the fewest routes, between every two stations. */
export function shortestPaths() {
  const ids = stations.map((station) => station.id);
  const spaces = Object.fromEntries(ids.map((a) => [a, Object.fromEntries(ids.map((b) => [b, a === b ? 0 : Infinity]))]));
  const hops = structuredClone(spaces);
  for (const route of routes) {
    spaces[route.from][route.to] = spaces[route.to][route.from] = Math.min(spaces[route.from][route.to], route.length);
    hops[route.from][route.to] = hops[route.to][route.from] = 1;
  }
  for (const table of [spaces, hops]) {
    for (const k of ids) for (const a of ids) for (const b of ids) table[a][b] = Math.min(table[a][b], table[a][k] + table[k][b]);
  }
  return { spaces, hops };
}

export function buildTickets() {
  const { spaces, hops } = shortestPaths();
  const build = (ticket) => {
    if (hops[ticket.from][ticket.to] < 2) {
      throw new Error(`ticket ${ticket.from}-${ticket.to} joins two stations that share a route`);
    }
    return { id: `t-${ticket.from}-${ticket.to}`, from: ticket.from, to: ticket.to, points: spaces[ticket.from][ticket.to], notes: [] };
  };
  return { schemaVersion: 1, ticketSetId: "china-v1-tickets", long: longTickets.map(build), regular: regularTickets.map(build) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const map = buildMap();
  const tickets = buildTickets();
  writeFileSync(path.join(outDir, "map.json"), `${JSON.stringify(map, null, 2)}\n`);
  writeFileSync(path.join(outDir, "tickets.json"), `${JSON.stringify(tickets, null, 2)}\n`);
  console.log(`wrote ${path.relative(rootDir, outDir)}: ${map.stations.length} stations, ${map.routes.length} routes, ${tickets.long.length + tickets.regular.length} tickets`);
}
