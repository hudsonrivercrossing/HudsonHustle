// The Western Regions map (西域 · 开元二十年, 732), written once as tables and turned into the snapshot's
// map.json and tickets.json.
//   node scripts/config/western-regions-map-source.mjs                 writes the two files
//   node scripts/config/western-regions-map-source.mjs --tables        prints the station and route tables
//   node scripts/config/western-regions-map-source.mjs --preview a.svg draws the board without a basemap
//
// One scale east-west, and that scale times STRETCH north-south: the real country is a band four times
// as wide as it is tall, and a board cannot hold it otherwise. `project` turns longitude and latitude
// into board units; each station then sits a few units from that point to leave room for names and
// routes (`realX`, `realY` keep the true point).
//
// A route's length in spaces is not typed in: it is the most spaces its drawn path can hold at
// SPACE_TARGET units a space, by the same arithmetic board-geometry.ts uses. `len` in a route's
// options fixes it by hand. Colours are dealt out by `dealColours` so no two routes at one station
// share a colour where that can be avoided; `color` in the options fixes one by hand.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(rootDir, "configs/hudson-hustle/releases/western-regions");

// One or two sentences for each station and for the routes a Tang text says something about, with the
// name record behind each (Tang name and its source, local name, today's place, what is unconfirmed).
// Drafted only from the source-checked notes in docs/map/western-regions-names.
export const stories = JSON.parse(readFileSync(path.join(rootDir, "scripts/config/western-regions-stories.json"), "utf8"));

export const board = { width: 1200, height: 900, padX: 60, padY: 60 };

const RAD = Math.PI / 180;
export const WEST = 60.5;
export const NORTH = 45.3;
export const MID_LATITUDE = 38;
/** Board units per kilometre east-west, and how much taller the north-south scale is. */
export const UNITS_PER_KM = 0.24;
export const STRETCH = 1.78;
export const ORIGIN = { x: 72, y: 58 };
const KM_PER_DEGREE = 111.2;

/** Board position of a point on the Earth. */
export function project(lon, lat) {
  return {
    x: ORIGIN.x + (lon - WEST) * KM_PER_DEGREE * Math.cos(MID_LATITUDE * RAD) * UNITS_PER_KM,
    y: ORIGIN.y + (NORTH - lat) * KM_PER_DEGREE * UNITS_PER_KM * STRETCH
  };
}

// id, Tang name, the name a reader today knows it by, tier, lon, lat, offset from the true point (dx, dy),
// label dx/dy/anchor
const S = (id, name, sub, tier, lon, lat, ox, oy, dx, dy, anchor) => {
  const real = project(lon, lat);
  return { id, name, sub, tier, lon, lat, x: Math.round(real.x + ox), y: Math.round(real.y + oy), realX: Math.round(real.x), realY: Math.round(real.y), dx, dy, anchor };
};
export const stations = [
  // 关中、陇右、河西
  S("changan", "长安", "西安", "anchor", 108.94, 34.27, 0, 0, -14, 30, "end"),
  S("lanzhou", "兰州", "金城", "first-ring", 103.83, 36.06, 6, 14, 14, 26, "start"),
  S("lingzhou", "灵州", "吴忠", "first-ring", 106.19, 37.99, 14, -10, 16, 4, "start"),
  S("liangzhou", "凉州", "武威", "anchor", 102.64, 37.93, 0, -8, 14, -14, "start"),
  S("ganzhou", "甘州", "张掖", "first-ring", 100.45, 38.93, -18, -14, 18, -2, "start"),
  S("shazhou", "沙州", "敦煌", "anchor", 94.66, 40.14, 0, 0, 10, 34, "start"),
  S("shanzhou", "鄯州", "乐都", "first-ring", 102.4, 36.48, -34, 22, -14, 28, "end"),
  S("juyan", "同城", "居延", "other", 101.07, 41.95, 0, 0, 16, -8, "start"),
  // 天山南北、塔里木
  S("yizhou", "伊州", "哈密", "first-ring", 93.51, 42.83, 10, 0, 14, -14, "start"),
  S("xizhou", "西州", "高昌", "anchor", 89.19, 42.86, 4, 12, 14, 26, "start"),
  S("tingzhou", "庭州", "北庭", "first-ring", 89.21, 44.1, -8, -14, 0, -20, "middle"),
  S("qiuci", "龟兹", "库车", "anchor", 82.96, 41.72, 0, 0, 0, -20, "middle"),
  S("bohuan", "拨换", "阿克苏", "first-ring", 80.26, 41.17, -14, 8, -14, 26, "end"),
  S("shule", "疏勒", "喀什", "anchor", 75.99, 39.47, 0, 0, 16, 22, "start"),
  S("shicheng", "石城镇", "若羌", "first-ring", 88.17, 39.02, 0, 0, 0, 32, "middle"),
  S("yutian", "于阗", "和田", "anchor", 79.93, 37.11, 0, 0, 14, 26, "start"),
  S("congling", "葱岭镇", "塔什库尔干", "other", 75.23, 37.77, -6, 4, -16, 4, "end"),
  // 七河、粟特、吐火罗
  S("suiye", "碎叶", "托克马克", "first-ring", 75.2, 42.8, 0, 0, 0, -20, "middle"),
  S("shiguo", "石国", "塔什干", "first-ring", 69.28, 41.31, -6, -6, -16, -8, "end"),
  S("bahanna", "拔汗那", "费尔干纳", "first-ring", 71.6, 40.9, 16, 16, 14, 26, "start"),
  S("kangguo", "康国", "撒马尔罕", "anchor", 66.98, 39.67, 0, 0, 14, -14, "start"),
  S("anguo", "安国", "布哈拉", "first-ring", 64.43, 39.77, -18, -8, 0, -20, "middle"),
  S("mulu", "木鹿", "梅尔夫", "anchor", 61.83, 37.66, 0, 0, 16, 26, "start"),
  S("fuhe", "缚喝", "巴尔赫", "first-ring", 66.9, 36.76, 0, 0, 16, 24, "start"),
  // 天竺的门口、吐蕃
  S("jiantuoluo", "健驮逻", "犍陀罗", "first-ring", 72.43, 34.02, -18, 12, 0, 32, "middle"),
  S("geshimi", "个失蜜", "克什米尔", "other", 74.8, 34.09, 28, 0, 16, 22, "start"),
  S("luoxie", "逻些", "拉萨", "first-ring", 91.13, 29.65, 0, -6, 16, 6, "start")
];

// from, to, type, options: { len, color, twin, suffix, bend, via, loco }
// `bend` bows the route sideways by that many board units (positive is to the left of travel);
// `via` gives exact waypoints instead, as [lon, lat] of a real place or { x, y } on the board.
// Types as the board names them: "ferry" is 流沙, a desert stage no caravan crosses without a guide;
// "tunnel" is 雪岭, a pass where the weather has the last word.
const R = (from, to, type = "normal", options = {}) => ({ from, to, type, ...options });
export const routeTable = [
  // 出长安
  R("changan", "lanzhou"),
  R("changan", "lingzhou"),
  R("changan", "liangzhou", "normal", { via: [[106.28, 36.0]] }),
  R("lanzhou", "liangzhou"),
  R("lingzhou", "liangzhou"),
  R("lanzhou", "shanzhou"),
  // 河西走廊、居延、青海道
  R("liangzhou", "ganzhou", "normal", { twin: "liangzhou-ganzhou", bend: 9, suffix: "a" }),
  R("liangzhou", "ganzhou", "normal", { twin: "liangzhou-ganzhou", bend: -9, suffix: "b" }),
  R("ganzhou", "shazhou", "normal", { bend: -24 }),
  R("shanzhou", "ganzhou", "tunnel"),
  R("ganzhou", "juyan"),
  R("lingzhou", "juyan", "ferry"),
  R("juyan", "yizhou", "ferry"),
  R("shanzhou", "shicheng", "ferry", { bend: -22 }),
  R("shanzhou", "luoxie", "tunnel", { color: "gray" }),
  // 进西域
  R("shazhou", "yizhou", "ferry", { twin: "shazhou-yizhou", bend: 9, suffix: "a" }),
  R("shazhou", "yizhou", "ferry", { twin: "shazhou-yizhou", bend: -9, suffix: "b" }),
  R("shazhou", "xizhou", "ferry"),
  R("shazhou", "shicheng", "ferry"),
  R("yizhou", "xizhou", "normal", { twin: "yizhou-xizhou", bend: 9, suffix: "a" }),
  R("yizhou", "xizhou", "normal", { twin: "yizhou-xizhou", bend: -9, suffix: "b" }),
  R("yizhou", "tingzhou", "tunnel"),
  R("xizhou", "tingzhou", "tunnel"),
  // 塔里木
  R("xizhou", "qiuci", "normal", { bend: -10 }),
  R("xizhou", "shicheng", "ferry"),
  R("qiuci", "bohuan", "normal", { twin: "qiuci-bohuan", bend: 9, suffix: "a" }),
  R("qiuci", "bohuan", "normal", { twin: "qiuci-bohuan", bend: -9, suffix: "b" }),
  R("bohuan", "shule", "normal", { bend: 32, len: 2 }),
  R("bohuan", "yutian", "ferry"),
  R("shicheng", "yutian", "ferry", { bend: 12 }),
  R("yutian", "shule"),
  R("shule", "congling", "tunnel"),
  R("yutian", "congling", "normal", { bend: -26, len: 2 }),
  // 天山北道、七河
  R("tingzhou", "suiye", "normal", { bend: 18 }),
  R("bohuan", "suiye", "tunnel"),
  R("suiye", "shiguo", "normal", { bend: 16 }),
  // 粟特、吐火罗
  R("shiguo", "kangguo", "normal", { twin: "shiguo-kangguo", bend: 9, suffix: "a" }),
  R("shiguo", "kangguo", "normal", { twin: "shiguo-kangguo", bend: -9, suffix: "b" }),
  R("shiguo", "bahanna"),
  R("shule", "bahanna", "tunnel"),
  R("bahanna", "kangguo", "ferry"),
  R("kangguo", "anguo", "normal", { twin: "kangguo-anguo", bend: 9, suffix: "a" }),
  R("kangguo", "anguo", "normal", { twin: "kangguo-anguo", bend: -9, suffix: "b" }),
  R("anguo", "mulu", "ferry", { bend: 22, len: 2 }),
  R("kangguo", "fuhe", "tunnel"),
  R("fuhe", "mulu", "normal", { bend: -22, len: 2 }),
  R("congling", "fuhe", "tunnel"),
  // 天竺的门口
  R("fuhe", "jiantuoluo", "tunnel"),
  R("jiantuoluo", "geshimi", "tunnel"),
  R("congling", "geshimi", "tunnel")
];

const stationById = new Map(stations.map((station) => [station.id, station]));
const COLOURS = ["crimson", "amber", "emerald", "cobalt", "violet", "obsidian", "ivory", "rose"];
/** The shortest a space is drawn when lengths are worked out; the layout test's floor is 22. */
const SPACE_TARGET = 27;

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

function drawnLength(route) {
  const points = [stationById.get(route.from), ...waypointsFor(route), stationById.get(route.to)];
  let total = 0;
  for (let i = 1; i < points.length; i++) total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  return total;
}

/** As board-geometry.ts shares a path out between spaces, with a little taken off for a bent path. */
function spaceLength(total, count, bent) {
  const endClearance = Math.min(38, Math.max(24, total * 0.14) + (bent ? 3 : 0));
  const usable = Math.max(36, total - endClearance * 2);
  const gap = Math.max(16, Math.min(22, usable / Math.max(4, count * 2.4)));
  return (usable - gap * (count - 1)) / count;
}

function spacesFor(route) {
  if (route.len) return route.len;
  const total = drawnLength(route);
  let best = 0;
  for (let count = 1; count <= 6; count++) if (spaceLength(total, count, Boolean(route.bend || route.via)) >= SPACE_TARGET) best = count;
  if (best === 0) throw new Error(`${route.from}-${route.to} is too short to draw (${Math.round(total)} units)`);
  return best;
}

/** Longest routes first, each takes the colour least used so far that no route at either end has. */
function dealColours(list) {
  const used = Object.fromEntries(COLOURS.map((colour) => [colour, 0]));
  const atStation = new Map(stations.map((station) => [station.id, new Set()]));
  const order = [...list].sort((a, b) => b.length - a.length || `${a.from}${a.to}`.localeCompare(`${b.from}${b.to}`));
  for (const route of order) {
    if (!route.color) {
      const free = COLOURS.filter((colour) => !atStation.get(route.from).has(colour) && !atStation.get(route.to).has(colour));
      const pool = free.length > 0 ? free : COLOURS;
      route.color = pool.reduce((best, colour) => (used[colour] < used[best] ? colour : best));
    }
    if (route.color !== "gray") used[route.color] += route.length;
    atStation.get(route.from).add(route.color);
    atStation.get(route.to).add(route.color);
  }
  return list;
}

export const routes = dealColours(
  routeTable.map((route) => {
    const length = spacesFor(route);
    // A desert stage of four spaces or more needs a guide; six needs two.
    const loco = route.type === "ferry" ? (route.loco ?? (length >= 6 ? 2 : length >= 4 ? 1 : 0)) : undefined;
    return { ...route, length, ...(loco !== undefined ? { loco } : {}) };
  })
);

// What the table calls its pieces on this map. Display only; the rules do not know these words.
//   骆驼  one camel of the caravan set down on each space of a route
//   萨保  the caravan leader (Sogdian s'rtp'w), the wild card
//   过所  the Tang travel pass, which names where its holder is going
//   邸店  the inn and warehouse a merchant puts up at: the piece built in a city
// The eight cards are goods of the road.
export const vocabulary = {
  train: "骆驼",
  locomotive: "萨保",
  ticket: "过所",
  station: "邸店",
  placeRecord: "地名卡",
  cards: { ivory: "丝绢", crimson: "胡锦", emerald: "于阗玉", cobalt: "青金石", violet: "葡萄酒", amber: "香药", obsidian: "骏马", rose: "珊瑚" }
};

/** The rows of a station's record, in the order a reader asks them: the `card` written for players, not the research notes beside it. */
const recordOf = (entry) => [
  { label: "唐代的名字", text: entry.card.name },
  { label: "当地语言", text: entry.card.local },
  { label: "今天", text: entry.card.today },
  { label: "存疑", text: entry.card.doubt }
];

const routeId = (route) => `${route.from}-${route.to}${route.suffix ? `-${route.suffix}` : ""}`;

export function buildMap() {
  return {
    schemaVersion: 1,
    mapId: "western-regions-v1",
    name: "西域 · 开元二十年",
    // The table is in Chinese on this map: every sentence, not only the names.
    lang: "zh-Hans",
    board,
    typeLabelOverrides: { ferry: "流沙", tunnel: "雪岭" },
    vocabulary,
    stations: stations.map((station) => ({
      id: station.id,
      name: station.name,
      label: station.name,
      labelSub: station.sub,
      active: true,
      tier: station.tier,
      lat: station.lat,
      lon: station.lon,
      boardX: station.x,
      boardY: station.y,
      labelDx: station.dx,
      labelDy: station.dy,
      labelAnchor: station.anchor,
      ...(stories.stations[station.id] ? { story: stories.stations[station.id].story, record: recordOf(stories.stations[station.id]) } : {})
    })),
    routes: routes.map((route) => ({
      id: routeId(route),
      from: route.from,
      to: route.to,
      length: route.length,
      color: route.color,
      type: route.type,
      ...(route.loco !== undefined ? { locomotiveCost: route.loco } : {}),
      ...(route.twin ? { twinGroup: route.twin } : {}),
      waypoints: waypointsFor(route),
      ...(stories.routes[`${route.from}-${route.to}`] ? { story: stories.routes[`${route.from}-${route.to}`].story } : {})
    }))
  };
}

// A ticket is worth the fewest spaces that connect its two stations, so the deck follows the board
// whenever a route length changes. No ticket joins two stations that share a route.
const T = (from, to) => ({ from, to });
export const longTickets = [
  T("changan", "shule"),
  T("changan", "suiye"),
  T("luoxie", "qiuci"),
  T("lingzhou", "bahanna"),
  T("tingzhou", "fuhe"),
  T("juyan", "yutian"),
  T("liangzhou", "kangguo"),
  T("shanzhou", "geshimi")
];
export const regularTickets = [
  T("changan", "shazhou"), T("changan", "ganzhou"), T("changan", "juyan"), T("changan", "luoxie"), T("lanzhou", "shicheng"),
  T("lanzhou", "yizhou"), T("lingzhou", "shazhou"), T("liangzhou", "xizhou"), T("ganzhou", "tingzhou"),
  T("shanzhou", "yizhou"), 
  T("shazhou", "qiuci"), T("shazhou", "yutian"), T("yizhou", "suiye"),
  T("xizhou", "shule"), T("xizhou", "suiye"), T("xizhou", "yutian"), T("tingzhou", "bohuan"), T("tingzhou", "shiguo"),
  T("qiuci", "yutian"), 
  T("shicheng", "shule"), T("shule", "geshimi"),
  T("yutian", "fuhe"), T("yutian", "geshimi"), T("congling", "kangguo"), 
  
  T("kangguo", "jiantuoluo"), T("mulu", "jiantuoluo"),
  T("fuhe", "geshimi"),
  T("lanzhou", "xizhou"), T("lingzhou", "shicheng"), T("liangzhou", "qiuci"), T("juyan", "qiuci"), T("shanzhou", "xizhou"), T("yizhou", "shule"), T("tingzhou", "yutian"), T("xizhou", "bahanna"), T("shicheng", "fuhe"), T("qiuci", "kangguo"), T("bohuan", "anguo"), T("suiye", "mulu"), T("suiye", "fuhe"), T("shiguo", "jiantuoluo"), T("anguo", "geshimi"), T("mulu", "congling"), T("lanzhou", "qiuci"), T("ganzhou", "yutian"),
  T("changan", "xizhou"), T("changan", "shicheng"), T("lanzhou", "shule"), T("lingzhou", "qiuci"), T("juyan", "suiye"), T("shanzhou", "yutian"), T("yizhou", "kangguo"), T("xizhou", "fuhe"), T("tingzhou", "jiantuoluo"), T("shazhou", "bahanna"), T("shazhou", "shiguo"), T("ganzhou", "shule"), T("shicheng", "kangguo"), T("qiuci", "mulu"), T("luoxie", "xizhou"), T("liangzhou", "yutian")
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
    const story = stories.tickets?.[`${ticket.from}-${ticket.to}`]?.story;
    return { id: `t-${ticket.from}-${ticket.to}`, from: ticket.from, to: ticket.to, points: spaces[ticket.from][ticket.to], ...(story ? { story } : { notes: [] }) };
  };
  return { schemaVersion: 1, ticketSetId: "western-regions-v1-tickets", long: longTickets.map(build), regular: regularTickets.map(build) };
}

const PREVIEW_COLOURS = { crimson: "#c95d72", amber: "#d6a436", emerald: "#2f988c", cobalt: "#4769d0", violet: "#8659c4", obsidian: "#39414f", ivory: "#e2d2ae", rose: "#db82a5", gray: "#9a9488" };
function preview() {
  const out = [`<svg viewBox="0 0 ${board.width} ${board.height}" xmlns="http://www.w3.org/2000/svg" font-family="'Kaiti SC','Songti SC',serif">`, `<rect width="${board.width}" height="${board.height}" fill="#f1e6cf"/>`];
  for (let lon = 65; lon <= 110; lon += 5) { const a = project(lon, 46), b = project(lon, 28.5); out.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#d9c9a6"/><text x="${a.x + 3}" y="${a.y + 12}" font-size="10" fill="#a08f70">${lon}°E</text>`); }
  for (let lat = 30; lat <= 45; lat += 5) { const a = project(60.5, lat), b = project(111, lat); out.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#d9c9a6"/><text x="${a.x - 10}" y="${a.y - 3}" font-size="10" fill="#a08f70">${lat}°N</text>`); }
  for (const route of routes) {
    const points = [stationById.get(route.from), ...waypointsFor(route), stationById.get(route.to)];
    out.push(`<polyline points="${points.map((p) => `${p.x},${p.y}`).join(" ")}" fill="none" stroke="${PREVIEW_COLOURS[route.color]}" stroke-width="9" ${route.type === "tunnel" ? 'stroke-dasharray="3 5"' : route.type === "ferry" ? 'stroke-dasharray="14 5"' : ""}/>`);
    const mid = points[Math.floor(points.length / 2)], prev = points[Math.floor(points.length / 2) - 1];
    const mx = points.length % 2 ? mid.x : (mid.x + prev.x) / 2, my = points.length % 2 ? mid.y : (mid.y + prev.y) / 2;
    out.push(`<circle cx="${mx}" cy="${my}" r="9" fill="#fff"/><text x="${mx}" y="${my + 4}" font-size="12" text-anchor="middle">${route.length}</text>`);
  }
  for (const s of stations) {
    out.push(`<line x1="${s.realX}" y1="${s.realY}" x2="${s.x}" y2="${s.y}" stroke="#b33" stroke-width="1"/><circle cx="${s.x}" cy="${s.y}" r="8" fill="#fbf6ea" stroke="#3a2d1d" stroke-width="2"/>`);
    out.push(`<text x="${s.x + s.dx}" y="${s.y + s.dy}" font-size="17" text-anchor="${s.anchor}" fill="#2a2015">${s.name}<tspan font-size="11" fill="#6b5a45"> ${s.sub}</tspan></text>`);
  }
  out.push("</svg>");
  return out.join("\n");
}

function summary() {
  const spaces = routes.reduce((sum, route) => sum + route.length, 0);
  const byLength = [1, 2, 3, 4, 5, 6].map((n) => routes.filter((route) => route.length === n).length);
  const colours = Object.fromEntries([...COLOURS, "gray"].map((colour) => [colour, routes.filter((route) => route.color === colour).reduce((sum, route) => sum + route.length, 0)]));
  const moved = Math.max(...stations.map((s) => Math.hypot(s.x - s.realX, s.y - s.realY)));
  return { stations: stations.length, routes: routes.length, spaces, byLength, ferry: routes.filter((r) => r.type === "ferry").length, tunnel: routes.filter((r) => r.type === "tunnel").length, colours, moved: Math.round(moved) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args[0] === "--preview") {
    writeFileSync(args[1], preview());
    console.log(JSON.stringify(summary()));
  } else if (args[0] === "--tables") {
    for (const route of routes) console.log(`| ${stationById.get(route.from).name}–${stationById.get(route.to).name} | ${route.length} | ${route.color} | ${route.type}${route.loco ? ` +${route.loco}` : ""} | ${Math.round(drawnLength(route))} |`);
    console.log(JSON.stringify(summary()));
  } else {
    const map = buildMap();
    const tickets = buildTickets();
    writeFileSync(path.join(outDir, "map.json"), `${JSON.stringify(map, null, 2)}\n`);
    writeFileSync(path.join(outDir, "tickets.json"), `${JSON.stringify(tickets, null, 2)}\n`);
    console.log(`wrote ${path.relative(rootDir, outDir)}: ${map.stations.length} stations, ${map.routes.length} routes, ${tickets.long.length + tickets.regular.length} tickets`);
  }
}
