// The Japan 1988 map, written once as tables and turned into the snapshot's map.json and tickets.json.
//   node scripts/config/japan-map-source.mjs            writes the two files
//   node scripts/config/japan-map-source.mjs --tables   prints the station and route tables for notes.md
// Stations carry their real latitude and longitude for reference. The board is a diagram, not a
// projection: the islands are turned about 20 degrees clockwise, western Honshu is enlarged and
// Tohoku and Hokkaido are squeezed, so every station is placed by hand. The basemap
// (japan-basemap.mjs) bends its coastline to follow these positions.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(rootDir, "configs/hudson-hustle/releases/japan");

export const board = { width: 1200, height: 900, padX: 90, padY: 90 };

// id, kanji, romaji, tier, lat, lon, board x/y, label dx/dy/anchor, why it is on the map, and what removing it takes (null = keep)
const S = (id, kanji, romaji, tier, lat, lon, x, y, dx, dy, anchor, why, removal = null) => ({ id, kanji, romaji, tier, lat, lon, x, y, dx, dy, anchor, why, removal });
export const stations = [
  S("sapporo", "札幌", "Sapporo", "anchor", 43.06, 141.35, 930, 50, -18, 0, "end", "北海道中心"),
  S("asahikawa", "旭川", "Asahikawa", "other", 43.77, 142.37, 1060, 45, 18, 6, "start", "道北终点，函馆本线的尽头", "尽头站，无需补线"),
  S("kushiro", "釧路", "Kushiro", "other", 42.98, 144.38, 1160, 160, -6, 34, "middle", "道东终点；石胜线（1981）和新狩胜隧道", "尽头站，无需补线"),
  S("muroran", "室蘭", "Muroran", "first-ring", 42.32, 140.97, 995, 150, 18, 4, "start", "函馆–札幌的特急走室兰本线（经东室兰）；青森–室兰渡轮的港口", "把 青森–室蘭 渡轮改成 青森–函館；函館–札幌 只剩一条"),
  S("hakodate", "函館", "Hakodate", "anchor", 41.77, 140.73, 900, 205, -18, 2, "end", "青函隧道北口，北海道的门户"),
  S("aomori", "青森", "Aomori", "anchor", 40.82, 140.74, 1040, 300, 18, 4, "start", "本州北端，青函隧道南口"),
  S("akita", "秋田", "Akita", "first-ring", 39.72, 140.1, 925, 365, -18, -2, "end", "日本海侧走廊：奥羽本线、羽越本线"),
  S("morioka", "盛岡", "Morioka", "first-ring", 39.7, 141.15, 1100, 420, 18, 2, "start", "1988 年东北新干线的北端"),
  S("sendai", "仙台", "Sendai", "anchor", 38.26, 140.87, 1075, 555, 18, 4, "start", "东北地方中心"),
  S("niigata", "新潟", "Niigata", "anchor", 37.92, 139.04, 890, 515, 20, 2, "start", "上越新干线终点，日本海侧枢纽"),
  S("nagano", "長野", "Nagano", "first-ring", 36.65, 138.18, 815, 600, -18, 2, "end", "信越本线、篠之井线、中央西线的山区节点", "新潟–名古屋 要改走金泽或东京"),
  S("tokyo", "東京", "Tokyo", "anchor", 35.68, 139.77, 1040, 765, 18, 8, "start", "首都，四条新干线的起点"),
  S("kanazawa", "金沢", "Kanazawa", "first-ring", 36.56, 136.65, 660, 495, -18, -8, "end", "北陆"),
  S("shizuoka", "静岡", "Shizuoka", "other", 34.98, 138.38, 905, 825, 0, 36, "middle", "东海道本线的中间站，让“ひかり”有站可跳", "同时把 東京–名古屋 的 6 格新干线改成普通干线"),
  S("nagoya", "名古屋", "Nagoya", "anchor", 35.17, 136.9, 775, 755, 4, 36, "middle", "中部枢纽"),
  S("kyoto", "京都", "Kyoto", "anchor", 35.0, 135.77, 625, 650, -18, -6, "end", "山阴本线和北陆本线（湖西线）的起点"),
  S("osaka", "大阪", "Osaka", "anchor", 34.7, 135.5, 600, 750, 4, 36, "middle", "关西中心；神户并入本站"),
  S("okayama", "岡山", "Okayama", "first-ring", 34.67, 133.92, 455, 640, 18, -8, "start", "濑户大桥线和伯备线的起点"),
  S("matsue", "松江", "Matsue", "first-ring", 35.47, 133.05, 395, 430, 0, -22, "middle", "山阴侧唯一的站"),
  S("hiroshima", "広島", "Hiroshima", "anchor", 34.4, 132.46, 320, 590, 0, -22, "middle", "山阳；去松山的航线"),
  S("shimonoseki", "下関", "Shimonoseki", "first-ring", 33.95, 130.94, 215, 495, 0, -22, "middle", "本州西端，山阳、山阴在此会合，关门隧道东口"),
  S("takamatsu", "高松", "Takamatsu", "first-ring", 34.34, 134.05, 495, 745, 14, 32, "start", "濑户大桥南口，四国的门户"),
  S("kochi", "高知", "Kōchi", "other", 33.56, 133.53, 425, 845, 18, 8, "start", "四国太平洋侧；土赞线、予土线", "无需补线，高松–松山 仍通"),
  S("matsuyama", "松山", "Matsuyama", "first-ring", 33.84, 132.77, 345, 740, 0, 36, "middle", "四国西部；去广岛、别府的航线"),
  S("fukuoka", "福岡", "Fukuoka", "anchor", 33.6, 130.4, 115, 560, -18, -8, "end", "博多，山阳新干线终点"),
  S("oita", "大分", "Ōita", "first-ring", 33.24, 131.61, 240, 665, 18, 4, "start", "别府并入本站；日丰本线、丰肥本线、别府航路"),
  S("nagasaki", "長崎", "Nagasaki", "other", 32.75, 129.87, 45, 655, 8, 36, "middle", "九州西端，长崎本线终点", "尽头站，无需补线"),
  S("kumamoto", "熊本", "Kumamoto", "first-ring", 32.8, 130.71, 130, 705, -18, 26, "end", "鹿儿岛本线、丰肥本线"),
  S("kagoshima", "鹿児島", "Kagoshima", "anchor", 31.6, 130.55, 150, 860, 18, 6, "start", "九州南端，去那霸的港口"),
  S("naha", "那覇", "Naha", "other", 26.21, 127.68, 42, 795, 4, -22, "middle", "冲绳（1972 年返还）；没有铁路，只有航线。画在左下角的附图里，不按比例", "尽头站，无需补线")
];

// from, to, length, colour, type, the real line it stands for, and options { twin, suffix, bend, via, loco, cut }.
// `bend` bows the route sideways by that many board units (positive is to the left of travel);
// `via` gives exact waypoints instead. `cut` marks a candidate for removal and says why.
const R = (from, to, length, color, type, real, options = {}) => ({ from, to, length, color, type, real, ...options });
export const routes = [
  // The Pacific side
  R("aomori", "morioka", 2, "crimson", "normal", "東北本線"),
  R("morioka", "sendai", 2, "amber", "normal", "東北本線・東北新幹線"),
  R("sendai", "tokyo", 4, "emerald", "normal", "東北本線・常磐線", { twin: "sendai-tokyo", bend: 16, suffix: "a" }),
  R("sendai", "tokyo", 4, "ivory", "normal", "東北新幹線（1982，当时到上野）", { twin: "sendai-tokyo", bend: -16, suffix: "b" }),
  R("tokyo", "shizuoka", 2, "ivory", "tunnel", "東海道本線，丹那トンネル（1934）"),
  R("shizuoka", "nagoya", 2, "crimson", "normal", "東海道本線"),
  // Leaves Tokyo between the Nagano line and the Tōkaidō main line, so none of its six spaces sits under another route.
  R("tokyo", "nagoya", 6, "cobalt", "normal", "東海道新幹線「ひかり」，不停静冈", {
    via: [{ x: 985, y: 756 }, { x: 938, y: 722 }, { x: 885, y: 704 }, { x: 832, y: 712 }, { x: 795, y: 735 }]
  }),
  R("nagoya", "kyoto", 2, "obsidian", "normal", "東海道本線・東海道新幹線"),
  R("kyoto", "osaka", 1, "amber", "normal", "東海道本線", { twin: "kyoto-osaka", bend: 12, suffix: "a" }),
  R("kyoto", "osaka", 1, "violet", "normal", "阪急京都線・京阪本線", { twin: "kyoto-osaka", bend: -12, suffix: "b" }),
  R("nagoya", "osaka", 3, "rose", "normal", "関西本線・近鉄", { bend: -22, cut: "京都的旁路" }),
  R("osaka", "okayama", 2, "emerald", "normal", "山陽本線・山陽新幹線"),
  R("okayama", "hiroshima", 2, "ivory", "normal", "山陽本線・山陽新幹線"),
  R("hiroshima", "shimonoseki", 2, "crimson", "normal", "山陽本線・山陽新幹線"),
  // The Japan Sea side
  R("aomori", "akita", 2, "obsidian", "normal", "奥羽本線"),
  R("akita", "niigata", 3, "violet", "normal", "羽越本線"),
  R("niigata", "kanazawa", 4, "amber", "normal", "信越本線・北陸本線"),
  R("kanazawa", "kyoto", 3, "emerald", "tunnel", "北陸本線，北陸トンネル（1962，13.87 km）"),
  R("kyoto", "matsue", 4, "cobalt", "normal", "山陰本線"),
  R("matsue", "shimonoseki", 4, "rose", "normal", "山陰本線"),
  // Across the mountains
  R("akita", "morioka", 2, "gray", "tunnel", "田沢湖線，仙岩トンネル（1966）"),
  R("tokyo", "niigata", 4, "rose", "tunnel", "上越線 清水トンネル（1931）・上越新幹線 大清水トンネル（1982，22.2 km）", { cut: "模拟里最冷的线路" }),
  R("tokyo", "nagano", 3, "violet", "tunnel", "信越本線，碓氷峠"),
  R("nagano", "niigata", 2, "crimson", "normal", "信越本線"),
  R("nagano", "nagoya", 3, "amber", "normal", "篠ノ井線・中央西線"),
  R("nagoya", "kanazawa", 4, "gray", "tunnel", "高山本線，宮トンネル（1934）"),
  R("okayama", "matsue", 3, "obsidian", "tunnel", "伯備線，谷田峠トンネル"),
  // Shikoku
  R("okayama", "takamatsu", 1, "cobalt", "normal", "瀬戸大橋線（1988-04-10）"),
  R("takamatsu", "matsuyama", 3, "amber", "normal", "予讃線"),
  R("takamatsu", "kochi", 2, "violet", "tunnel", "土讃線，大歩危トンネル（1968）"),
  R("matsuyama", "kochi", 2, "gray", "normal", "予讃線・予土線（1974）・土讃線，经宇和岛、洼川"),
  R("hiroshima", "matsuyama", 2, "gray", "ferry", "石崎汽船・瀬戸内海汽船 広島–呉–松山（1965 起）", { loco: 1 }),
  R("matsuyama", "oita", 2, "gray", "ferry", "関西汽船 別府航路（松山–別府）；宇和島運輸 八幡浜–別府", { loco: 1 }),
  // Kyushu and Okinawa
  R("shimonoseki", "fukuoka", 2, "obsidian", "tunnel", "山陽本線 関門トンネル（1942）", { twin: "kanmon", bend: 14, suffix: "a" }),
  R("shimonoseki", "fukuoka", 2, "ivory", "tunnel", "山陽新幹線 新関門トンネル（1975，18.7 km）", { twin: "kanmon", bend: -14, suffix: "b" }),
  R("shimonoseki", "oita", 3, "amber", "tunnel", "関門トンネル・日豊本線", { cut: "和关门双线走的是同一条隧道" }),
  R("fukuoka", "nagasaki", 2, "emerald", "normal", "長崎本線"),
  R("fukuoka", "kumamoto", 2, "rose", "normal", "鹿児島本線"),
  R("kumamoto", "oita", 2, "crimson", "tunnel", "豊肥本線，坂の上トンネル"),
  R("kumamoto", "kagoshima", 3, "cobalt", "normal", "鹿児島本線"),
  R("oita", "kagoshima", 4, "violet", "normal", "日豊本線"),
  R("kagoshima", "naha", 3, "gray", "ferry", "大島運輸・照国郵船・琉球海運 鹿児島–那覇", { loco: 2, via: [{ x: 118, y: 878 }, { x: 78, y: 868 }, { x: 52, y: 838 }] }),
  // Hokkaido and the Tsugaru strait
  R("aomori", "hakodate", 2, "rose", "tunnel", "海峡線，青函トンネル（1988-03-13，53.85 km）"),
  R("aomori", "muroran", 3, "gray", "ferry", "東日本フェリー 青森–室蘭（1967–2008）", { loco: 1 }),
  R("hakodate", "sapporo", 3, "emerald", "normal", "函館本線，经小樽（山線）", { bend: 26 }),
  R("hakodate", "muroran", 2, "amber", "normal", "函館本線・室蘭本線"),
  R("muroran", "sapporo", 2, "obsidian", "normal", "室蘭本線・千歳線"),
  R("sapporo", "asahikawa", 2, "crimson", "normal", "函館本線"),
  R("sapporo", "kushiro", 4, "ivory", "tunnel", "石勝線・根室本線，新狩勝トンネル（1966）")
];

/** Real 1988 lines and sailings left off to keep the board the size it is. Any of them can come back. */
export const routesLeftOut = [
  ["秋田–仙台", 3, "隧道", "奥羽本線・仙山線，仙山トンネル（1937）"],
  ["新潟–仙台", 3, "隧道", "磐越西線"],
  ["広島–松江", 3, "普通", "芸備線・木次線"],
  ["福岡–大分", 2, "普通", "久大本線"],
  ["旭川–釧路", 3, "普通", "石北本線・釧網本線；加回后旭川、钏路不再是尽头站"],
  ["大阪–高松", 2, "渡轮", "ジャンボフェリー 神戸–高松（1969 起）"],
  ["新潟–札幌", 5, "渡轮", "新日本海フェリー 新潟–小樽（1974 起）"],
  ["仙台–室蘭", 5, "渡轮", "太平洋フェリー 仙台–苫小牧（1973 起）"],
  ["東京–釧路", 6, "渡轮", "近海郵船 東京–釧路（1972–1999）"],
  ["長崎–熊本", 1, "渡轮", "九州商船 島原–三角（1964–2006）；加回后长崎不再是尽头站"]
];

const stationById = new Map(stations.map((station) => [station.id, station]));
export const stationName = (station) => `${station.kanji} ${station.romaji}`;

function waypointsFor(route) {
  if (route.via) return route.via;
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

export const routeId = (route) => `${route.from}-${route.to}${route.suffix ? `-${route.suffix}` : ""}`;

export function buildMap() {
  return {
    schemaVersion: 1,
    mapId: "japan-1988-v1",
    name: "日本 1988 · 一本列島",
    lang: "ja",
    board,
    stations: stations.map((station) => ({
      id: station.id,
      name: stationName(station),
      label: station.kanji,
      labelSub: station.romaji,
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
      id: routeId(route),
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
  T("akita", "matsue"),
  T("kushiro", "niigata"),
  T("sapporo", "nagoya"),
  T("sendai", "hiroshima"),
  T("kanazawa", "kagoshima"),
  T("tokyo", "nagasaki"),
  T("aomori", "okayama")
];
export const regularTickets = [
  T("matsuyama", "fukuoka"), T("nagano", "osaka"), T("muroran", "morioka"), T("okayama", "oita"), T("nagoya", "takamatsu"),
  T("kanazawa", "shizuoka"), T("kyoto", "shimonoseki"), T("hakodate", "niigata"), T("takamatsu", "kumamoto"), T("asahikawa", "aomori"),
  T("sendai", "nagano"), T("sapporo", "morioka"), T("matsue", "matsuyama"), T("nagasaki", "kagoshima"), T("okayama", "kumamoto"),
  T("osaka", "fukuoka"), T("shizuoka", "matsue"), T("hiroshima", "kagoshima"), T("aomori", "tokyo"), T("nagoya", "kochi"),
  T("muroran", "sendai"), T("osaka", "oita"), T("asahikawa", "akita"), T("hakodate", "nagano"), T("kyoto", "fukuoka"),
  T("muroran", "niigata"), T("akita", "shizuoka"), T("kushiro", "aomori"), T("kanazawa", "shimonoseki"), T("hakodate", "tokyo"),
  T("kanazawa", "matsuyama"), T("shizuoka", "kochi"), T("niigata", "okayama"), T("kyoto", "nagasaki"), T("kushiro", "morioka"),
  T("nagoya", "oita"), T("tokyo", "hiroshima"), T("nagano", "shimonoseki"), T("morioka", "kyoto"), T("osaka", "kagoshima"),
  T("naha", "fukuoka"), T("naha", "hiroshima")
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
  return { schemaVersion: 1, ticketSetId: "japan-1988-v1-tickets", long: longTickets.map(build), regular: regularTickets.map(build) };
}

const TYPE_NAMES = { normal: "普通", tunnel: "隧道", ferry: "渡轮" };
const COLOR_NAMES = { crimson: "红", amber: "黄", emerald: "绿", cobalt: "蓝", violet: "紫", obsidian: "黑", ivory: "白", rose: "粉", gray: "灰（任意色）" };

/** The station, route and left-out tables of notes.md, so the notes cannot drift from the data. */
function tables() {
  const tickets = [...longTickets, ...regularTickets];
  const lines = ["| 站点 | 为什么留 | 线路数 | 车票数 | 可删 | 删除后要做的事 |", "|---|---|---|---|---|---|"];
  for (const station of stations) {
    const routeCount = routes.filter((route) => route.from === station.id || route.to === station.id).length;
    const ticketCount = tickets.filter((ticket) => ticket.from === station.id || ticket.to === station.id).length;
    lines.push(`| ${stationName(station)} | ${station.why} | ${routeCount} | ${ticketCount} | ${station.removal ? "候选" : "否"} | ${station.removal ?? "—"} |`);
  }
  lines.push("", "| 线路 | 格数 | 颜色 | 类型 | 现实对应 | 可删 |", "|---|---|---|---|---|---|");
  for (const route of routes) {
    const type = `${TYPE_NAMES[route.type]}${route.loco ? `，需 ${route.loco} 张机车` : ""}${route.twin ? "，双线" : ""}`;
    lines.push(`| ${stationById.get(route.from).kanji}–${stationById.get(route.to).kanji} | ${route.length} | ${COLOR_NAMES[route.color]} | ${type} | ${route.real} | ${route.cut ? `候选：${route.cut}` : ""} |`);
  }
  lines.push("", "| 线路 | 格数 | 类型 | 现实对应（1988 年都在运营） |", "|---|---|---|---|");
  for (const [name, length, type, real] of routesLeftOut) {
    lines.push(`| ${name} | ${length} | ${type} | ${real} |`);
  }
  return lines.join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--tables")) {
    console.log(tables());
  } else {
    const map = buildMap();
    const tickets = buildTickets();
    writeFileSync(path.join(outDir, "map.json"), `${JSON.stringify(map, null, 2)}\n`);
    writeFileSync(path.join(outDir, "tickets.json"), `${JSON.stringify(tickets, null, 2)}\n`);
    console.log(`wrote ${path.relative(rootDir, outDir)}: ${map.stations.length} stations, ${map.routes.length} routes, ${routes.reduce((sum, route) => sum + route.length, 0)} spaces, ${tickets.long.length + tickets.regular.length} tickets`);
  }
}
