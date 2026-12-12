// The Eighty Days map (the world of 1872, after Jules Verne), written once as tables and turned into
// the snapshot's map.json and tickets.json.
//   node scripts/config/eighty-days-map-source.mjs
// The sheet is a scroll: London at the left edge, New York at the right, and the Atlantic left off.
// Stations carry their real latitude and longitude. Board positions keep the same order east to west
// and north to south, but the scale is not constant: Europe, India and the United States are drawn
// large and the oceans small. The basemap (eighty-days-basemap.mjs) bends its coastlines to these
// board positions, so a station moved here moves the land under it there.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(rootDir, "configs/hudson-hustle/releases/eighty-days");

export const board = { width: 1200, height: 900, padX: 90, padY: 90 };

// id, name, tier, lat, lon, board x/y, label dx/dy/anchor, optional shorter name for the board
const S = (id, name, tier, lat, lon, x, y, dx, dy, anchor, label) => ({ id, name, tier, lat, lon, x, y, dx, dy, anchor, label: label ?? name });
export const stations = [
  // Europe
  S("london", "London", "anchor", 51.5, -0.1, 80, 75, 14, -14, "start"),
  S("paris", "Paris", "first-ring", 48.9, 2.3, 140, 172, 16, -10, "start"),
  S("marseille", "Marseille", "other", 43.3, 5.4, 132, 288, 10, 32, "end"),
  S("brindisi", "Brindisi", "first-ring", 40.6, 17.9, 228, 292, 14, -14, "start"),
  S("gibraltar", "Gibraltar", "other", 36.1, -5.4, 45, 355, 16, 6, "start"),
  // Egypt, Arabia and the Cape
  S("suez", "Suez", "anchor", 30.0, 32.5, 300, 440, 16, 6, "start"),
  S("aden", "Aden", "first-ring", 12.8, 45.0, 335, 632, -14, 6, "end"),
  S("st-helena", "St. Helena", "other", -15.9, -5.7, 45, 720, 16, 0, "start"),
  S("cape-town", "Cape Town", "other", -33.9, 18.4, 170, 838, 0, 34, "middle"),
  S("mauritius", "Mauritius", "other", -20.2, 57.5, 345, 818, -10, -16, "end"),
  // India and Ceylon
  S("bombay", "Bombay", "anchor", 18.9, 72.8, 458, 545, -14, -8, "end"),
  S("allahabad", "Allahabad", "first-ring", 25.4, 81.8, 510, 405, 0, -18, "middle"),
  S("calcutta", "Calcutta", "anchor", 22.6, 88.4, 565, 502, -14, 10, "end"),
  S("madras", "Madras", "other", 13.1, 80.3, 528, 645, -14, 14, "end"),
  S("galle", "Galle", "first-ring", 6.0, 80.2, 508, 755, -20, 30, "start"),
  // The Far East
  S("singapore", "Singapore", "anchor", 1.3, 103.8, 625, 768, 12, -8, "start"),
  S("batavia", "Batavia", "other", -6.1, 106.8, 675, 868, 16, 8, "start"),
  S("hong-kong", "Hong Kong", "anchor", 22.3, 114.2, 685, 545, 16, 10, "start"),
  S("shanghai", "Shanghai", "first-ring", 31.2, 121.5, 703, 425, -14, 6, "end"),
  S("yokohama", "Yokohama", "anchor", 35.4, 139.6, 758, 312, -12, -10, "end"),
  // The Pacific
  S("honolulu", "Honolulu", "other", 21.3, -157.9, 822, 585, 0, 34, "middle"),
  // America
  S("san-francisco", "San Francisco", "anchor", 37.8, -122.4, 880, 375, 16, 6, "start"),
  S("salt-lake-city", "Salt Lake City", "first-ring", 40.8, -111.9, 962, 252, -14, -2, "end", "Salt Lake"),
  S("omaha", "Omaha", "first-ring", 41.3, -96.0, 1045, 290, -14, 38, "end"),
  S("chicago", "Chicago", "first-ring", 41.9, -87.6, 1105, 190, 0, -18, "middle"),
  S("st-louis", "St. Louis", "other", 38.6, -90.2, 1085, 400, -14, 26, "end"),
  S("new-orleans", "New Orleans", "other", 30.0, -90.1, 1080, 520, -14, 6, "end"),
  S("new-york", "New York", "anchor", 40.7, -74.0, 1160, 300, -16, 6, "end"),
  S("aspinwall", "Aspinwall", "other", 9.4, -79.9, 1110, 690, 0, 34, "middle")
];

// from, to, length, colour, type, options: { twin, suffix, bend, via, loco }
// Types as the board names them: "ferry" is a Mail Steamer, "tunnel" is The Unforeseen.
// `bend` bows the route sideways by that many board units (positive is to the left of travel);
// `via` gives points the route curves through.
const R = (from, to, length, color, type = "normal", options = {}) => ({ from, to, length, color, type, ...options });
const sea = (from, to, length, color, options = {}) => R(from, to, length, color, "ferry", { ...(length >= 6 ? { loco: 2 } : length >= 4 ? { loco: 1 } : {}), ...options });
export const routes = [
  // Europe: the Indian Mail by rail to Brindisi, the French mail by Marseille
  R("london", "paris", 2, "cobalt", "normal", { twin: "london-paris", bend: 14, suffix: "a" }),
  R("london", "paris", 2, "rose", "normal", { twin: "london-paris", bend: -14, suffix: "b" }),
  R("paris", "brindisi", 3, "ivory"),
  R("paris", "marseille", 2, "gray"),
  sea("brindisi", "suez", 3, "emerald"),
  sea("marseille", "suez", 4, "violet", { via: [[205, 385]] }),
  // The old way round, by the Cape
  sea("london", "gibraltar", 4, "amber", { via: [[28, 150], [22, 265]] }),
  sea("gibraltar", "st-helena", 5, "gray", { via: [[18, 540]] }),
  sea("st-helena", "cape-town", 3, "obsidian"),
  sea("cape-town", "mauritius", 3, "crimson"),
  sea("mauritius", "galle", 3, "gray"),
  sea("mauritius", "batavia", 6, "ivory"),
  // The Red Sea and the Arabian Sea
  sea("suez", "aden", 3, "crimson", { twin: "suez-aden", bend: 14, suffix: "a" }),
  sea("suez", "aden", 3, "obsidian", { twin: "suez-aden", bend: -14, suffix: "b" }),
  sea("aden", "bombay", 3, "amber"),
  sea("aden", "galle", 4, "cobalt"),
  // India
  R("bombay", "allahabad", 3, "rose", "tunnel"),
  R("allahabad", "calcutta", 2, "emerald"),
  R("bombay", "madras", 2, "violet"),
  sea("madras", "calcutta", 3, "gray"),
  sea("madras", "galle", 2, "gray"),
  // The Bay of Bengal and the China Sea
  sea("galle", "singapore", 3, "rose", { via: [[566, 708]] }),
  sea("calcutta", "singapore", 4, "obsidian"),
  sea("singapore", "batavia", 2, "gray"),
  sea("singapore", "hong-kong", 4, "amber"),
  sea("batavia", "hong-kong", 5, "emerald", { via: [[738, 722]] }),
  sea("hong-kong", "shanghai", 2, "gray", { type: "tunnel" }),
  sea("shanghai", "yokohama", 2, "crimson"),
  sea("hong-kong", "yokohama", 4, "cobalt", { via: [[750, 452]] }),
  // The Pacific
  sea("yokohama", "san-francisco", 6, "gray", { via: [[785, 190], [850, 200]] }),
  sea("yokohama", "honolulu", 5, "violet"),
  sea("honolulu", "san-francisco", 4, "ivory"),
  // America
  R("san-francisco", "salt-lake-city", 3, "obsidian", "tunnel"),
  R("salt-lake-city", "omaha", 3, "crimson", "tunnel", { via: [[1005, 195]] }),
  R("omaha", "chicago", 2, "amber"),
  R("chicago", "new-york", 2, "emerald"),
  R("omaha", "st-louis", 2, "cobalt"),
  R("st-louis", "new-york", 2, "violet"),
  R("st-louis", "new-orleans", 2, "ivory"),
  sea("new-orleans", "aspinwall", 3, "rose"),
  sea("new-york", "aspinwall", 5, "obsidian", { via: [[1176, 500]] }),
  sea("san-francisco", "aspinwall", 6, "gray", { via: [[910, 545], [1000, 660]] })
];

// One line for the player about each station and each route: what the novel does there, or what the
// place was in 1872. The board shows it when the station or route is picked. Twin routes share a line.
export const stationStories = {
  london: "The Reform Club, Pall Mall. Mr. Fogg stakes £20,000 that he will be back here in eighty days.",
  paris: "Passepartout's own city, crossed in eighty minutes between two stations, in a driving rain.",
  marseille: "Home port of the Messageries Maritimes, the French mail line to Egypt, India and China.",
  brindisi: "The heel of Italy. The Indian Mail now comes here by rail, and the Mongolia waits at the quay.",
  gibraltar: "The Rock at the gate of the Mediterranean, and a coaling station on the way south.",
  suez: "The canal is three years old. Detective Fix watches the quay for a bank robber from London.",
  aden: "The Mongolia takes on coal at Steamer Point, fifteen hours ahead of time.",
  "st-helena": "A speck in the South Atlantic where Cape-bound ships watered, and where Napoleon died.",
  "cape-town": "Until the canal opened, every ship for India turned the corner of Africa here.",
  mauritius: "A British sugar island, and a French mail station in the middle of the Indian Ocean.",
  bombay: "Passepartout walks into the pagoda on Malabar Hill with his shoes on, and pays for it later.",
  allahabad: "Where the rails begin again. Mr. Fogg arrives on an elephant, with Aouda saved from the pyre.",
  calcutta: "A court-room, £2,000 of bail left behind for the pagoda, and the Rangoon caught an hour before she sails.",
  madras: "The old Company port on the Coromandel coast, reached from Bombay by the new line across the Deccan.",
  galle: "Point de Galle, at the southern tip of Ceylon: the cross-roads of the eastern mail steamers.",
  singapore: "The Rangoon stops to coal. Mr. Fogg and Aouda take a carriage out among the palms.",
  batavia: "Capital of the Dutch East Indies, beside the Sunda Strait that the tea clippers ran for home.",
  "hong-kong": "The last British soil on the way east. Fix gets Passepartout drunk, and the Carnatic sails early.",
  shanghai: "A treaty port near the mouth of the Yangtze. The Tankadere meets the American steamer three miles out.",
  yokohama: "Passepartout, alone and hungry, joins the Long Noses of a Japanese acrobat troupe.",
  honolulu: "The Sandwich Islands, half-way house of the Pacific, ruled by its own king in 1872.",
  "san-francisco": "Landed on the 3rd of December, and straight into an election meeting that ends in fists.",
  "salt-lake-city": "The Mormon capital. An elder lectures on the train, and the party sees the town in two hours.",
  omaha: "End of the Union Pacific on the Missouri. Mr. Fogg arrives by sledge, under sail, across the snow.",
  chicago: "Rebuilt already after the fire of 1871. Mr. Fogg only changes trains.",
  "st-louis": "The great river city, where the lines of the West meet the Mississippi steamboats.",
  "new-orleans": "The cotton port of the Gulf, a hundred miles up the Mississippi.",
  "new-york": "The China has sailed forty-five minutes ago. Mr. Fogg looks along the Hudson for another ship.",
  aspinwall: "Atlantic end of the Panama Railroad. Before 1869 this was the quick way to California."
};
const routeStories = {
  "london>paris": "By Dover and Calais: left London at 8.45 p.m. on Wednesday the 2nd of October.",
  "paris>brindisi": "Through the Mont Cenis tunnel, opened in 1871, and down the length of Italy by Turin.",
  "paris>marseille": "The express to the south, for the French mail boats.",
  "brindisi>suez": "The Mongolia of the Peninsular and Oriental Company, due at Suez on the 9th of October.",
  "marseille>suez": "The Messageries Maritimes, the French rival of the P. & O.",
  "london>gibraltar": "Out of the Channel and across the Bay of Biscay: the first leg of the old way round.",
  "gibraltar>st-helena": "Down the coast of Africa and across the Line, the long way that the canal has just made old.",
  "st-helena>cape-town": "The last stretch of the old road, to Table Bay.",
  "cape-town>mauritius": "Round the Cape of Storms and up into the Indian Ocean.",
  "mauritius>galle": "From the sugar island north to Ceylon, to join the eastern mails.",
  "mauritius>batavia": "Across the empty south of the Indian Ocean to the Sunda Strait, the clippers' road to China.",
  "suez>aden": "Thirteen hundred and ten miles of the Red Sea. Mr. Fogg plays whist and seldom comes on deck.",
  "aden>bombay": "Across the Arabian Sea with a fair wind: the Mongolia reaches Bombay two days early.",
  "aden>galle": "The P. & O. road to Ceylon and the Far East, which leaves Bombay to one side.",
  "bombay>allahabad": "The newspapers said the line was finished. It stops at the hamlet of Kholby, fifty miles short.",
  "allahabad>calcutta": "Down the valley of the Ganges by Benares, the two days gained already lost.",
  "bombay>madras": "Across the Deccan to the Coromandel coast.",
  "madras>calcutta": "Up the Bay of Bengal by coasting steamer.",
  "madras>galle": "A short run down the coast to Ceylon.",
  "galle>singapore": "The P. & O. main line, round Acheen Head and down the Strait of Malacca.",
  "calcutta>singapore": "The Rangoon of the P. & O., across the Bay of Bengal.",
  "singapore>batavia": "Across the Line to Java and the Dutch.",
  "singapore>hong-kong": "The Rangoon in a gale in the China Sea, and a day lost.",
  "batavia>hong-kong": "Up the China Sea from Java, keeping Singapore out of it.",
  "hong-kong>shanghai": "The pilot-boat Tankadere, twenty tons, through a typhoon.",
  "shanghai>yokohama": "The American steamer for Nagasaki and Yokohama, stopped off Shanghai with a gun and a flag at half-mast.",
  "hong-kong>yokohama": "The Carnatic. Passepartout is on board; his master is not.",
  "yokohama>san-francisco": "The General Grant of the Pacific Mail, a paddle-steamer: twenty-two days and the 180th meridian.",
  "yokohama>honolulu": "The southern track across the Pacific, by the Sandwich Islands.",
  "honolulu>san-francisco": "The island steamer to the Golden Gate.",
  "san-francisco>salt-lake-city": "The Central Pacific over the Sierra Nevada. A herd of buffalo stops the train for three hours.",
  "salt-lake-city>omaha": "The Union Pacific. A shaky bridge at Medicine Bow, the Sioux at Fort Kearney, and a sledge with sails.",
  "omaha>chicago": "The Chicago and Rock Island Railroad, running directly east.",
  "chicago>new-york": "The last nine hundred miles of rail, run at full speed.",
  "omaha>st-louis": "Down the Missouri valley to the Mississippi.",
  "st-louis>new-york": "By ferry over the Mississippi, which has no bridge here yet, and the trunk lines east.",
  "st-louis>new-orleans": "Down the Mississippi, the steamboats' own river.",
  "new-orleans>aspinwall": "Across the Gulf and the Caribbean to the Isthmus.",
  "new-york>aspinwall": "The Atlantic half of the old Panama route to California.",
  "san-francisco>aspinwall": "The Pacific Mail's first line, down the coast to Panama and over the Isthmus by rail."
};

const stationById = new Map(stations.map((station) => [station.id, station]));

/** A smooth line through the given points, as closely spaced waypoints (the two ends left out). */
function curveThrough(points, stepsPerSpan = 6) {
  const p = [points[0], ...points, points.at(-1)];
  const out = [];
  for (let i = 1; i < p.length - 2; i += 1) {
    for (let step = i === 1 ? 1 : 0; step < stepsPerSpan; step += 1) {
      const t = step / stepsPerSpan;
      const at = (k) =>
        0.5 * (2 * p[i][k] + (p[i + 1][k] - p[i - 1][k]) * t + (2 * p[i - 1][k] - 5 * p[i][k] + 4 * p[i + 1][k] - p[i + 2][k]) * t * t + (3 * p[i][k] - p[i - 1][k] - 3 * p[i + 1][k] + p[i + 2][k]) * t * t * t);
      out.push({ x: Math.round(at(0)), y: Math.round(at(1)) });
    }
  }
  return out;
}

function storyOf(table, key) {
  if (!table[key]) throw new Error(`no story for ${key}`);
  return table[key];
}

function waypointsFor(route) {
  const a = stationById.get(route.from);
  const b = stationById.get(route.to);
  if (route.via) return curveThrough([[a.x, a.y], ...route.via, [b.x, b.y]]);
  if (!route.bend) return [];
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
    mapId: "eighty-days-v1",
    name: "Eighty Days · 1872",
    board,
    typeLabelOverrides: { ferry: "Mail Steamer", tunnel: "The Unforeseen" },
    stations: stations.map((station) => ({
      id: station.id,
      name: station.name,
      label: station.label,
      active: true,
      tier: station.tier,
      lat: station.lat,
      lon: station.lon,
      boardX: station.x,
      boardY: station.y,
      labelDx: station.dx,
      labelDy: station.dy,
      labelAnchor: station.anchor,
      story: storyOf(stationStories, station.id)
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
      waypoints: waypointsFor(route),
      story: storyOf(routeStories, `${route.from}>${route.to}`)
    }))
  };
}

// A ticket is worth the fewest spaces that connect its two stations, so the deck follows the board
// whenever a route length changes. No ticket joins two stations that share a route.
const T = (from, to, story) => ({ from, to, story });
export const longTickets = [
  T("london", "calcutta", "The first half of the wager on British ground: the Mongolia to Bombay, then across India (ch. 5-15)"),
  T("suez", "hong-kong", "Fix's chase: his warrant is good only on British soil, and Hong Kong is the last of it (ch. 6-19)"),
  T("bombay", "yokohama", "From Passepartout's pagoda at Malabar Hill to his circus in Yokohama (ch. 10-23)"),
  T("calcutta", "san-francisco", "The Rangoon, the Carnatic and the General Grant (ch. 16-24)"),
  T("yokohama", "new-york", "The General Grant and the Pacific Railroad: across the ocean and the whole of the United States (ch. 24-31)"),
  T("london", "singapore", "The Peninsular and Oriental main line to the Straits"),
  T("cape-town", "yokohama", "The clipper route: round the Cape and up the China Sea, the way the canal had just made old")
];
export const regularTickets = [
  // Fogg's own stages, from the schedule in his notebook (ch. 7)
  T("london", "suez", "London to Suez by rail and steamboat, 7 days"),
  T("suez", "bombay", "Suez to Bombay by steamer, 13 days"),
  T("bombay", "calcutta", "Bombay to Calcutta by rail, 3 days, and an elephant where the line stops"),
  T("calcutta", "hong-kong", "Calcutta to Hong Kong by steamer, 13 days"),
  T("san-francisco", "new-york", "San Francisco to New York by rail, 7 days"),
  T("san-francisco", "omaha", "The Pacific Railroad, with the Sioux and the sledge (ch. 26-31)"),
  T("singapore", "yokohama", "The Rangoon's passengers change to the Carnatic"),
  T("hong-kong", "san-francisco", "The Pacific Mail's through service"),
  T("shanghai", "san-francisco", "The Tankadere hails the Yokohama steamer off Shanghai, in time for the General Grant (ch. 21-24)"),
  T("brindisi", "bombay", "The Mongolia's whole run (ch. 6-9)"),
  T("brindisi", "aden", "The Mongolia coals at Steamer Point (ch. 9)"),
  T("paris", "suez", "Passepartout's own country, crossed without seeing it (ch. 4-6)"),
  // Other ways the world could be crossed in 1872
  T("marseille", "aden", "The Messageries Maritimes to the East"),
  T("marseille", "bombay", "The French mail's rival run to India"),
  T("london", "cape-town", "The Cape mail"),
  T("gibraltar", "mauritius", "Round the Cape under steam"),
  T("st-helena", "galle", "The East Indiaman's old track"),
  T("cape-town", "galle", "The Cape to Ceylon"),
  T("cape-town", "batavia", "The Cape to the Sunda Strait"),
  T("mauritius", "singapore", "Mauritius to the Straits"),
  T("mauritius", "bombay", "Sugar island to cotton port"),
  T("aden", "madras", "Aden to the Coromandel coast"),
  T("aden", "calcutta", "Aden to the capital of British India"),
  T("aden", "singapore", "The P&O main line east of Aden"),
  T("allahabad", "madras", "Across the Deccan"),
  T("allahabad", "singapore", "The Ganges plain to the Straits"),
  T("bombay", "singapore", "Opium and cotton east"),
  T("madras", "hong-kong", "Madras to the China station"),
  T("galle", "hong-kong", "The P&O China line"),
  T("galle", "shanghai", "Ceylon to the Yangtze"),
  T("calcutta", "batavia", "Bengal to Java"),
  T("batavia", "shanghai", "The Dutch Indies to the treaty port"),
  T("batavia", "yokohama", "Java to Japan"),
  T("singapore", "honolulu", "The Straits to the Sandwich Islands"),
  T("shanghai", "honolulu", "China to the Sandwich Islands"),
  T("hong-kong", "honolulu", "Labourers from China for the island sugar plantations"),
  T("honolulu", "salt-lake-city", "The islands to the Mormon city"),
  T("honolulu", "aspinwall", "The islands to the Isthmus"),
  T("yokohama", "salt-lake-city", "Japan to the Great Salt Lake"),
  T("yokohama", "aspinwall", "Japan to Panama, the way before the railroad"),
  T("san-francisco", "new-orleans", "California to the Gulf"),
  T("san-francisco", "chicago", "The overland to Chicago"),
  T("salt-lake-city", "new-york", "The Mormon city to Broadway"),
  T("salt-lake-city", "st-louis", "The Rockies to the Mississippi"),
  T("omaha", "new-orleans", "Down the river"),
  T("chicago", "new-orleans", "The lakes to the Gulf"),
  T("chicago", "aspinwall", "Chicago to the Isthmus"),
  T("st-louis", "aspinwall", "The Mississippi to the Isthmus")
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
    return { id: `t-${ticket.from}-${ticket.to}`, from: ticket.from, to: ticket.to, points: spaces[ticket.from][ticket.to], story: ticket.story };
  };
  return { schemaVersion: 1, ticketSetId: "eighty-days-v1-tickets", long: longTickets.map(build), regular: regularTickets.map(build) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const map = buildMap();
  const tickets = buildTickets();
  writeFileSync(path.join(outDir, "map.json"), `${JSON.stringify(map, null, 2)}\n`);
  writeFileSync(path.join(outDir, "tickets.json"), `${JSON.stringify(tickets, null, 2)}\n`);
  const spaces = routes.reduce((sum, route) => sum + route.length, 0);
  console.log(`wrote ${path.relative(rootDir, outDir)}: ${map.stations.length} stations, ${map.routes.length} routes, ${spaces} spaces, ${tickets.long.length + tickets.regular.length} tickets`);
  if (process.argv.includes("--tickets")) {
    for (const ticket of [...tickets.long, ...tickets.regular]) console.log(String(ticket.points).padStart(3), ticket.from, "-", ticket.to);
  }
}
