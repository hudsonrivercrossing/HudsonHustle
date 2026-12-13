// The Eurasia map (丝路 · 开元二十年, 732): the land roads from Chang'an to Constantinople and the sea road
// from Guangzhou to the Persian Gulf, written once as tables and turned into map.json and tickets.json.
//   node scripts/config/eurasia-ring-map-source.mjs                 writes the two files
//   node scripts/config/eurasia-ring-map-source.mjs --tables        prints the route table
//   node scripts/config/eurasia-ring-map-source.mjs --preview a.svg draws the board without a basemap
//
// One scale east-west. North-south there are two: the land roads lie in a band 20 degrees tall and the
// sea road in one 33 degrees tall, so latitudes north of BREAK are drawn LAND_STRETCH times the
// east-west scale and latitudes south of it SEA_STRETCH times. East and west, north and south are
// always in the right order; distances north-south are not to one scale, and the basemap says so.
// `project` is the only place this is written; the basemap draws its coast through it.
//
// Route lengths and colours are worked out as on the Western Regions map: see that script's header.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(rootDir, "configs/hudson-hustle/releases/eurasia-ring");
const storiesPath = path.join(rootDir, "scripts/config/eurasia-ring-stories.json");
/** Stories and place records, once the name check has been turned into them. */
export const stories = existsSync(storiesPath) ? JSON.parse(readFileSync(storiesPath, "utf8")) : { stations: {}, routes: {} };

export const board = { width: 1200, height: 900, padX: 60, padY: 60 };

const RAD = Math.PI / 180;
export const WEST = 26.5;
export const NORTH = 47.6;
export const BREAK = 28;
export const SOUTH = -5;
export const MID_LATITUDE = 35;
/** Board units per kilometre east-west, and the two north-south scales as multiples of it. */
export const UNITS_PER_KM = 0.1335;
export const LAND_STRETCH = 1.95;
export const SEA_STRETCH = 0.49;
export const ORIGIN = { x: 52, y: 44 };
const KM_PER_DEGREE = 111.2;

/** Board position of a point on the Earth. */
export function project(lon, lat) {
  const perDegree = KM_PER_DEGREE * UNITS_PER_KM;
  const north = Math.max(lat, BREAK);
  const south = Math.min(lat, BREAK);
  return {
    x: ORIGIN.x + (lon - WEST) * KM_PER_DEGREE * Math.cos(MID_LATITUDE * RAD) * UNITS_PER_KM,
    y: ORIGIN.y + (NORTH - north) * perDegree * LAND_STRETCH + (BREAK - south) * perDegree * SEA_STRETCH
  };
}

// id, Tang name, the name a reader today knows it by, tier, lon, lat, offset from the true point (dx, dy),
// label dx/dy/anchor
const S = (id, name, sub, tier, lon, lat, ox, oy, dx, dy, anchor) => {
  const real = project(lon, lat);
  return { id, name, sub, tier, lon, lat, x: Math.round(real.x + ox), y: Math.round(real.y + oy), realX: Math.round(real.x), realY: Math.round(real.y), dx, dy, anchor };
};
export const stations = [
  // 陆路：长安到葱岭
  S("changan", "长安", "西安", "anchor", 108.94, 34.27, 0, 0, 16, 6, "start"),
  S("liangzhou", "凉州", "武威", "first-ring", 102.64, 37.93, 0, 0, 14, -14, "start"),
  S("shazhou", "沙州", "敦煌", "anchor", 94.66, 40.14, 0, 0, 0, -20, "middle"),
  S("xizhou", "西州", "高昌", "first-ring", 89.19, 42.86, 0, -6, 0, -20, "middle"),
  S("qiuci", "龟兹", "库车", "anchor", 82.96, 41.72, 0, 0, 0, -20, "middle"),
  S("shule", "疏勒", "喀什", "first-ring", 75.99, 39.47, -6, 6, 14, 28, "start"),
  S("yutian", "于阗", "和田", "first-ring", 79.93, 37.11, 10, 16, 14, 26, "start"),
  S("suiye", "碎叶", "托克马克", "first-ring", 75.2, 42.8, 0, -10, 0, -20, "middle"),
  S("luoxie", "逻些", "拉萨", "first-ring", 91.13, 29.65, 0, 0, 16, 6, "start"),
  // 葱岭以西
  S("kangguo", "康国", "撒马尔罕", "anchor", 66.98, 39.67, 0, -8, 0, -20, "middle"),
  S("fuhe", "缚喝", "巴尔赫", "first-ring", 66.9, 36.76, 10, 10, 16, 22, "start"),
  S("mulu", "木鹿", "梅尔夫", "first-ring", 61.83, 37.66, -14, 0, -6, 30, "end"),
  S("huoxun", "货利习弥", "花剌子模", "other", 60.6, 41.5, -10, -14, 0, -20, "middle"),
  S("jiantuoluo", "健驮逻", "犍陀罗", "first-ring", 72.43, 34.02, 8, 12, 16, 6, "start"),
  S("qunvcheng", "曲女城", "卡瑙季", "first-ring", 79.92, 27.06, 0, 0, 16, -8, "start"),
  // 波斯、两河、地中海、草原
  S("laiyi", "波斯", "赖伊", "first-ring", 51.44, 35.59, 0, 0, 0, -20, "middle"),
  S("yajuluo", "亚俱罗", "库法", "anchor", 44.4, 32.03, -6, -8, 0, 34, "middle"),
  S("moluo", "末罗", "巴士拉", "first-ring", 47.78, 30.5, 18, 44, 16, 6, "start"),
  S("shanguo", "小拂临", "大马士革", "first-ring", 36.29, 33.51, 0, 0, -16, 6, "end"),
  S("fulin", "拂菻", "君士坦丁堡", "anchor", 28.98, 41.01, 6, 0, 14, -14, "start"),
  S("kesa", "可萨", "伏尔加河口", "other", 48.0, 46.3, 0, 0, 16, 4, "start"),
  // 海道：广州到波斯湾
  S("guangzhou", "广州", "广东", "anchor", 113.26, 23.13, 0, 0, 16, 6, "start"),
  S("zhanpo", "林邑", "占婆", "first-ring", 108.3, 15.9, 6, 0, 16, 6, "start"),
  S("foshi", "室利佛逝", "巨港", "anchor", 104.75, -2.98, 0, 0, 16, 6, "start"),
  S("jietu", "羯荼", "吉打", "first-ring", 100.4, 5.7, 0, 0, -16, 4, "end"),
  S("shiziguo", "师子国", "斯里兰卡", "anchor", 80.4, 8.35, 0, 0, 0, 32, "middle"),
  S("danmolidi", "耽摩立底", "塔姆卢克", "first-ring", 87.92, 22.3, 0, 0, 16, 6, "start"),
  S("tiyu", "提䫻", "信德", "first-ring", 67.6, 24.75, 0, 0, 0, 32, "middle")
];

// from, to, type, options: { len, color, twin, suffix, bend, via, loco }
// `bend` bows the route sideways by that many board units (positive is to the left of travel);
// `via` gives exact waypoints instead, as [lon, lat] of a real place or { x, y } on the board.
// Types as the board names them: "ferry" is 海道, a sea passage, which needs a pilot when it is long;
// "tunnel" is 雪岭, a pass where the weather has the last word.
const R = (from, to, type = "normal", options = {}) => ({ from, to, type, ...options });
export const routeTable = [
  // 长安到葱岭
  R("changan", "liangzhou", "normal", { twin: "changan-liangzhou", bend: 9, suffix: "a" }),
  R("changan", "liangzhou", "normal", { twin: "changan-liangzhou", bend: -9, suffix: "b" }),
  R("liangzhou", "shazhou", "normal", { twin: "liangzhou-shazhou", bend: 9, suffix: "a" }),
  R("liangzhou", "shazhou", "normal", { twin: "liangzhou-shazhou", bend: -9, suffix: "b" }),
  R("shazhou", "xizhou"),
  R("shazhou", "yutian"),
  R("xizhou", "qiuci"),
  R("xizhou", "suiye", "normal", { bend: 20 }),
  R("qiuci", "shule"),
  R("qiuci", "suiye", "tunnel"),
  R("yutian", "shule"),
  // 吐蕃
  R("changan", "luoxie", "tunnel"),
  R("luoxie", "qunvcheng", "tunnel"),
  // 葱岭以西
  R("suiye", "kangguo"),
  R("shule", "kangguo", "tunnel"),
  R("shule", "fuhe", "tunnel"),
  R("yutian", "jiantuoluo", "tunnel"),
  R("kangguo", "fuhe", "tunnel"),
  R("kangguo", "mulu", "normal", { twin: "kangguo-mulu", bend: 9, suffix: "a" }),
  R("kangguo", "mulu", "normal", { twin: "kangguo-mulu", bend: -9, suffix: "b" }),
  R("kangguo", "huoxun"),
  R("fuhe", "mulu"),
  R("fuhe", "jiantuoluo", "tunnel"),
  R("jiantuoluo", "qunvcheng"),
  R("jiantuoluo", "tiyu"),
  R("qunvcheng", "danmolidi"),
  // 波斯到地中海，草原
  R("mulu", "laiyi", "normal", { twin: "mulu-laiyi", bend: 9, suffix: "a" }),
  R("mulu", "laiyi", "normal", { twin: "mulu-laiyi", bend: -9, suffix: "b" }),
  R("huoxun", "laiyi"),
  R("huoxun", "kesa"),
  R("laiyi", "yajuluo", "tunnel"),
  R("laiyi", "fulin", "tunnel", { bend: -20 }),
  R("yajuluo", "moluo"),
  R("yajuluo", "shanguo", "normal", { twin: "yajuluo-shanguo", bend: 9, suffix: "a" }),
  R("yajuluo", "shanguo", "normal", { twin: "yajuluo-shanguo", bend: -9, suffix: "b" }),
  R("shanguo", "fulin"),
  R("kesa", "fulin", "ferry", { bend: 16 }),
  // 海道
  R("changan", "guangzhou"),
  R("guangzhou", "zhanpo", "ferry", { twin: "guangzhou-zhanpo", bend: 9, suffix: "a" }),
  R("guangzhou", "zhanpo", "ferry", { twin: "guangzhou-zhanpo", bend: -9, suffix: "b" }),
  R("zhanpo", "foshi", "ferry", { twin: "zhanpo-foshi", bend: 9, suffix: "a" }),
  R("zhanpo", "foshi", "ferry", { twin: "zhanpo-foshi", bend: -9, suffix: "b" }),
  R("foshi", "jietu", "ferry", { twin: "foshi-jietu", bend: 9, suffix: "a" }),
  R("foshi", "jietu", "ferry", { twin: "foshi-jietu", bend: -9, suffix: "b" }),
  R("jietu", "shiziguo", "ferry"),
  R("jietu", "danmolidi", "ferry"),
  R("danmolidi", "shiziguo", "ferry"),
  R("shiziguo", "tiyu", "ferry"),
  R("tiyu", "moluo", "ferry"),
  R("shiziguo", "moluo", "ferry", { via: [[70, 9.5], [57.5, 19], [56.6, 26.4]], len: 6 })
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
    // A sea passage of four spaces or more needs a pilot; six needs two.
    const loco = route.type === "ferry" ? (route.loco ?? (length >= 6 ? 2 : length >= 4 ? 1 : 0)) : undefined;
    return { ...route, length, ...(loco !== undefined ? { loco } : {}) };
  })
);

// What the table calls its pieces on this map. Display only; the rules do not know these words.
// On land the piece is a caravan and at sea a ship, so the one word for both is 商旅, travelling
// merchants; the wild card is the 向导 who knows the way, on a desert track or through a strait.
export const vocabulary = {
  train: "商旅",
  locomotive: "向导",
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
    mapId: "eurasia-ring-v1",
    name: "丝路 · 陆与海",
    // The table is in Chinese on this map: every sentence, not only the names.
    lang: "zh-Hans",
    board,
    typeLabelOverrides: { ferry: "海道", tunnel: "雪岭" },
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
      ...(stories.stations[station.id] ? { story: stories.stations[station.id].story, ...(stories.stations[station.id].card ? { record: recordOf(stories.stations[station.id]) } : {}) } : {})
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
  T("changan", "fulin"),
  T("guangzhou", "moluo"),
  T("guangzhou", "laiyi"),
  T("changan", "shanguo"),
  T("guangzhou", "kangguo"),
  T("luoxie", "yajuluo"),
  T("shiziguo", "suiye"),
  T("xizhou", "moluo")
];
export const regularTickets = [
  T("changan", "xizhou"), T("changan", "yutian"), T("changan", "kangguo"), T("changan", "zhanpo"),
  T("changan", "foshi"), T("changan", "qunvcheng"), T("liangzhou", "suiye"), T("liangzhou", "luoxie"),
  T("shazhou", "kangguo"), T("shazhou", "jiantuoluo"), 
  T("yutian", "qunvcheng"),
  T("kangguo", "kesa"),
  T("fuhe", "tiyu"), T("mulu", "yajuluo"), T("mulu", "kesa"), T("huoxun", "fulin"),
  T("huoxun", "moluo"), T("yajuluo", "fulin"), T("yajuluo", "kesa"),
  T("moluo", "jiantuoluo"), T("jiantuoluo", "danmolidi"), T("jiantuoluo", "shiziguo"), 
  T("qunvcheng", "tiyu"), T("luoxie", "guangzhou"), T("guangzhou", "jietu"),
  T("guangzhou", "danmolidi"), T("zhanpo", "shiziguo"), T("foshi", "shiziguo"), T("foshi", "danmolidi"),
  T("jietu", "tiyu"), T("jietu", "qunvcheng"), T("danmolidi", "tiyu"), T("shiziguo", "yajuluo"), T("tiyu", "laiyi"),
  T("danmolidi", "moluo"),
  T("guangzhou", "tiyu"), T("zhanpo", "moluo"), T("foshi", "tiyu"), T("jietu", "moluo"), T("shazhou", "laiyi"), T("xizhou", "huoxun"), T("qiuci", "kesa"), T("luoxie", "tiyu"), T("changan", "mulu"), T("changan", "shiziguo"), T("guangzhou", "jiantuoluo"), T("shule", "yajuluo"), T("yutian", "moluo"), T("kangguo", "fulin"), T("suiye", "shanguo"), T("danmolidi", "kangguo"), T("zhanpo", "qunvcheng"), T("liangzhou", "huoxun"), T("luoxie", "foshi")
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
  return { schemaVersion: 1, ticketSetId: "eurasia-ring-v1-tickets", long: longTickets.map(build), regular: regularTickets.map(build) };
}

const PREVIEW_COLOURS = { crimson: "#c95d72", amber: "#d6a436", emerald: "#2f988c", cobalt: "#4769d0", violet: "#8659c4", obsidian: "#39414f", ivory: "#e2d2ae", rose: "#db82a5", gray: "#9a9488" };
function preview() {
  const out = [`<svg viewBox="0 0 ${board.width} ${board.height}" xmlns="http://www.w3.org/2000/svg" font-family="'Kaiti SC','Songti SC',serif">`, `<rect width="${board.width}" height="${board.height}" fill="#f1e6cf"/>`];
  for (let lon = 30; lon <= 115; lon += 10) { const a = project(lon, 47), b = project(lon, -5); out.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#d9c9a6"/><text x="${a.x + 3}" y="${a.y + 12}" font-size="10" fill="#a08f70">${lon}°E</text>`); }
  for (let lat = 0; lat <= 40; lat += 10) { const a = project(27, lat), b = project(117, lat); out.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#d9c9a6"/><text x="${a.x - 10}" y="${a.y - 3}" font-size="10" fill="#a08f70">${lat}°N</text>`); }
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
