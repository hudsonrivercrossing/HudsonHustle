// Draws the basemap of the Western Regions map: apps/web/public/basemaps/western-regions-732-v1.webp
//   node scripts/config/western-regions-basemap.mjs                  writes the webp
//   node scripts/config/western-regions-basemap.mjs --preview a.png  the same sheet with stations and routes on top
// Rivers, lakes, ranges and deserts are Natural Earth shapes (scripts/config/western-regions-geodata.json,
// made by western-regions-geodata-import.mjs) put through the same `project` the stations use, so the
// land is stretched north-south exactly as the board is and nothing is bent to fit. Lop Nur and the
// Aral Sea are drawn as Natural Earth's historic lakes, full, as they were in 732.
// The names are the ones Tang writers used; they are placed by hand, by longitude and latitude.
// The drawing is an SVG rendered by the Chromium that Playwright installs; `cwebp` writes the file.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { board, project, routes, stations, STRETCH, UNITS_PER_KM } from "./western-regions-map-source.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outPath = path.join(rootDir, "apps/web/public/basemaps/western-regions-732-v1.webp");
const geo = JSON.parse(readFileSync(path.join(rootDir, "scripts/config/western-regions-geodata.json"), "utf8"));
const WIDTH = board.width;
const HEIGHT = board.height;
const SCALE = 2;

// The mineral colours of a Dunhuang wall: plaster buff for the ground, earth red (土红), azurite (石青),
// malachite (石绿), white and ink. No other map in the game is painted in these.
const ink = { paper: "#e2c79c", paperEdge: "#cfae7c", red: "#a3422a", redDeep: "#7c2f1e", blue: "#2c5d88", blueDeep: "#1f4567", green: "#4c8c6b", greenDeep: "#356b50", white: "#f6ecd6", ochre: "#b98a4a", ink: "#2b2017", grid: "#b99a6a" };

/** A fixed scatter, so the sheet is the same every time it is drawn. */
function scatter(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}
function inside(x, y, ring) {
  let hit = false;
  for (let a = 0, b = ring.length - 1; a < ring.length; b = a++) {
    const [ax, ay] = ring[a];
    const [bx, by] = ring[b];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}
/** Points on a jittered grid that fall inside any of the rings, in board units. */
function fill(rings, step, random) {
  const boards = rings.map((ring) => ring.map(([lon, lat]) => { const p = project(lon, lat); return [p.x, p.y]; }));
  const points = [];
  for (const ring of boards) {
    const xs = ring.map((p) => p[0]);
    const ys = ring.map((p) => p[1]);
    for (let y = Math.max(0, Math.min(...ys)); y <= Math.min(HEIGHT, Math.max(...ys)); y += step * 0.72) {
      for (let x = Math.max(0, Math.min(...xs)); x <= Math.min(WIDTH, Math.max(...xs)); x += step) {
        const px = x + (random() - 0.5) * step * 0.8;
        const py = y + (random() - 0.5) * step * 0.5;
        if (inside(px, py, ring)) points.push([px, py]);
      }
    }
  }
  return points.sort((a, b) => a[1] - b[1]);
}
/** One peak as the early Tang painters drew them: a blue shoulder behind, a green face in front, a white edge. */
function peak(x, y, size, tall) {
  const w = size;
  const h = size * (tall ? 1.25 : 0.95);
  const back = `M${x - w * 0.15} ${y}L${x + w * 0.32} ${y - h * 0.82}L${x + w * 0.78} ${y}Z`;
  const front = `M${x - w * 0.6} ${y}L${x - w * 0.05} ${y - h}L${x + w * 0.5} ${y}Z`;
  const fold = `M${x - w * 0.05} ${y - h}L${x + w * 0.08} ${y - h * 0.45}L${x - w * 0.1} ${y}`;
  return `<path d="${back}" fill="${ink.blue}" stroke="${ink.white}" stroke-width="0.7" stroke-linejoin="round"/><path d="${front}" fill="${ink.green}" stroke="${ink.white}" stroke-width="0.8" stroke-linejoin="round"/><path d="${fold}" fill="none" stroke="${ink.greenDeep}" stroke-width="0.8"/>`;
}
/** A dune: one short arc of earth red. */
const dune = (x, y, size) => `<path d="M${x - size} ${y}Q${x} ${y - size * 0.75} ${x + size} ${y}" fill="none" stroke="${ink.red}" stroke-width="1" stroke-linecap="round" opacity="0.5"/>`;

const point = ([lon, lat]) => { const p = project(lon, lat); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; };
const pathOf = (lines, close) => lines.map((line) => `M${line.map(point).join("L")}${close ? "Z" : ""}`).join("");

// Which Natural Earth regions are drawn, and how.
const RANGES = new Set(["TIAN SHAN", "KUNLUN MOUNTAINS", "ALTUN MTS.", "QUILIAN MOUNTAINS", "PAMIRS", "HINDU KUSH", "KARAKORAM RA.", "HIMALAYAS", "ALTAY MOUNTAINS", "Borohoro Mts.", "Alataw Mts.", "Karatau Range", "Qinling Mountains", "Yin Mts.", "Kopet Dag Mts .", "Paropamisus Ra.", "Sulaiman Ra.", "Tarbagatay Ra.", "Hangayn Mts.", "Salt Ra.", "Siwalik Hills", "Lüliang Mts."]);
const DESERTS = new Set(["TAKLIMAKAN DESERT", "GOBI DESERT", "GARAGUM DESERT", "QIZILQUM DESERT", "Mu Us Desert", "BETPAQDALA DESERT", "Rigestan", "Margo Desert", "THAR DESERT", "LUT DESERT"]);
const PLATEAUS = new Set(["PLATEAU OF TIBET"]);
/** The great ranges are painted with bigger, closer peaks. */
const HIGH_RANGES = new Set(["TIAN SHAN", "KUNLUN MOUNTAINS", "PAMIRS", "HINDU KUSH", "KARAKORAM RA.", "HIMALAYAS", "QUILIAN MOUNTAINS"]);

// Tang names for the land, by longitude and latitude. size: 1 large, 2 medium, 3 small.
export const landNames = [
  { text: "天山", lon: 84.6, lat: 43.1, size: 1 },
  { text: "葱岭", lon: 73.2, lat: 38.75, size: 1 },
  { text: "大雪山", lon: 65.6, lat: 35.1, size: 2 },
  { text: "祁连山", lon: 97.6, lat: 38.7, size: 2 },
  { text: "南山", lon: 83.6, lat: 35.95, size: 2 },
  { text: "阴山", lon: 108.2, lat: 41.35, size: 3 },
  { text: "大流沙", lon: 83.4, lat: 39.15, size: 1 },
  { text: "莫贺延碛", lon: 96.6, lat: 41.75, size: 3 },
  { text: "大碛", lon: 105.2, lat: 43.3, size: 2 },
  { text: "热海", lon: 77.6, lat: 43.05, size: 3, water: true },
  { text: "蒲昌海", lon: 91.2, lat: 40.95, size: 3, water: true },
  { text: "青海", lon: 99.4, lat: 37.75, size: 3, water: true },
  { text: "夷播海", lon: 76.8, lat: 45.55, size: 3, water: true },
  { text: "居延海", lon: 102.9, lat: 42.55, size: 3, water: true },
  { text: "黄河", lon: 109.6, lat: 39.2, size: 3, water: true },
  { text: "药杀水", lon: 66.2, lat: 43.75, size: 3, water: true },
  { text: "乌浒水", lon: 61.6, lat: 40.75, size: 3, water: true },
  { text: "信度河", lon: 72.9, lat: 32.6, size: 3, water: true }
];
// Places that are not stations: towns a route passes, and one ruin.
export const placeNames = [
  { text: "原州", lon: 106.28, lat: 36.0, dx: 8, dy: 4 },
  { text: "瓜州", lon: 95.9, lat: 40.3, dx: 6, dy: -6 },
  { text: "楼兰故城", lon: 89.9, lat: 40.52, dx: 7, dy: 4, ruin: true },
  { text: "焉耆", lon: 86.57, lat: 42.06, dx: -4, dy: 16 },
  { text: "播仙镇", lon: 85.53, lat: 38.14, dx: 0, dy: 16 },
  { text: "怛逻斯", lon: 71.37, lat: 42.9, dx: 0, dy: -9 },
  { text: "史国", lon: 66.83, lat: 39.05, dx: -26, dy: 5 },
  { text: "梵衍那", lon: 67.83, lat: 34.82, dx: -34, dy: 14 },
  { text: "迦毕试", lon: 69.3, lat: 34.98, dx: 8, dy: -6 },
  { text: "护密", lon: 72.6, lat: 37.0, dx: 0, dy: 16 },
  { text: "小勃律", lon: 74.3, lat: 35.92, dx: -30, dy: 4 },
  { text: "伏俟城", lon: 99.55, lat: 36.9, dx: -40, dy: 14 }
];
// Who held what in 732: written on the land, with no line drawn round it.
export const realmNames = [
  { text: "安西都护府", lon: 84.4, lat: 40.5 },
  { text: "北庭都护府", lon: 93.6, lat: 44.75 },
  { text: "河西", lon: 98.2, lat: 40.6 },
  { text: "陇右", lon: 105.3, lat: 34.6 },
  { text: "吐蕃", lon: 89.0, lat: 33.2 },
  { text: "突骑施", lon: 72.6, lat: 44.5 },
  { text: "昭武九姓", lon: 65.2, lat: 41.2 },
  { text: "吐火罗", lon: 70.2, lat: 38.35 },
  { text: "大食", lon: 62.2, lat: 34.9 }
];
export const edgeNotes = [
  { text: "← 往波斯、拂菻", lon: 60.7, lat: 36.75, anchor: "start" },
  { text: "往天竺 ↓", lon: 71.3, lat: 32.15, anchor: "middle" },
  { text: "往泥婆罗、天竺 ↓", lon: 94.2, lat: 29.3, anchor: "middle" },
  { text: "往突厥牙帐 ↑", lon: 101.6, lat: 45.05, anchor: "middle" },
  { text: "← 往可萨", lon: 60.75, lat: 44.6, anchor: "start" }
];
export const sheetTitle = "西域";
export const sheetDate = "开元二十年 · 公元七三二年";
export const sheetNote = ["南北向比例为东西向的一点七八倍", "罗布泊、咸海按当时的水面画"];

function basemapSvg() {
  const random = scatter(732);
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH * SCALE}" height="${HEIGHT * SCALE}" viewBox="0 0 ${WIDTH} ${HEIGHT}" font-family="'Kaiti SC','STKaiti','Songti SC',serif">`);
  parts.push(`<defs>
    <radialGradient id="paper" cx="50%" cy="45%" r="78%"><stop offset="0%" stop-color="${ink.paper}"/><stop offset="100%" stop-color="${ink.paperEdge}"/></radialGradient>
    <filter id="plaster" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.16  0 0 0 0.55 -0.12"/></filter>
  </defs>`);
  parts.push(`<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#paper)"/><rect width="${WIDTH}" height="${HEIGHT}" filter="url(#plaster)" opacity="0.5"/>`);

  // The high plateau, a cool wash; the deserts, earth red with dunes.
  for (const region of geo.regions) {
    if (PLATEAUS.has(region.name)) parts.push(`<path d="${pathOf(region.lines, true)}" fill="${ink.green}" opacity="0.1"/>`);
  }
  for (const region of geo.regions) {
    if (!DESERTS.has(region.name)) continue;
    parts.push(`<path d="${pathOf(region.lines, true)}" fill="${ink.red}" opacity="0.2"/>`);
    for (const [x, y] of fill(region.lines, 26, random)) parts.push(dune(x, y, 5 + random() * 3));
  }
  for (const playa of geo.playas) parts.push(`<path d="${pathOf(playa.lines, true)}" fill="${ink.white}" opacity="0.4"/>`);

  for (const river of geo.rivers) {
    const width = river.rank <= 3 ? 2.6 : river.rank <= 6 ? 1.9 : 1.3;
    parts.push(`<path d="${pathOf(river.lines, false)}" fill="none" stroke="${ink.blue}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>`);
  }
  // The historic lakes go under the present ones, so the Aral Sea is whole and Lop Nur holds water.
  for (const lake of [...geo.historicLakes, ...geo.lakes]) parts.push(`<path d="${pathOf(lake.lines, true)}" fill="${ink.blue}" stroke="${ink.blueDeep}" stroke-width="1"/><path d="${pathOf(lake.lines, true)}" fill="none" stroke="${ink.white}" stroke-width="0.6" opacity="0.5" transform="translate(0 -1.2)"/>`);

  // The ranges, peak by peak, far ones first.
  const peaks = [];
  for (const region of geo.regions) {
    if (!RANGES.has(region.name)) continue;
    const high = HIGH_RANGES.has(region.name);
    for (const [x, y] of fill(region.lines, high ? 27 : 31, random)) peaks.push([x, y, (high ? 16 : 12) + random() * 6, random() > 0.6]);
  }
  peaks.sort((a, b) => a[1] - b[1]);
  parts.push(`<g opacity="0.72">${peaks.map(([x, y, size, tall]) => peak(x, y, size, tall)).join("")}</g>`);

  // Graticule every five degrees, numbered along the top and the left edge.
  for (let lon = 65; lon <= 110; lon += 5) {
    const top = project(lon, 47.5);
    parts.push(`<line x1="${top.x}" y1="0" x2="${top.x}" y2="${HEIGHT}" stroke="${ink.ink}" stroke-width="0.6" stroke-dasharray="1 5" opacity="0.45"/>`);
    parts.push(`<text x="${top.x + 3}" y="33" font-size="10" fill="${ink.ink}" opacity="0.7">东经 ${lon}°</text>`);
  }
  for (let lat = 30; lat <= 45; lat += 5) {
    const left = project(57, lat);
    parts.push(`<line x1="0" y1="${left.y}" x2="${WIDTH}" y2="${left.y}" stroke="${ink.ink}" stroke-width="0.6" stroke-dasharray="1 5" opacity="0.45"/>`);
    parts.push(`<text x="24" y="${left.y - 4}" font-size="10" fill="${ink.ink}" opacity="0.7">北纬 ${lat}°</text>`);
  }

  const halo = `stroke="${ink.paper}" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round"`;
  for (const realm of realmNames) {
    const p = project(realm.lon, realm.lat);
    parts.push(`<text x="${p.x}" y="${p.y}" font-size="21" text-anchor="middle" letter-spacing="9" fill="${ink.redDeep}" opacity="0.62" ${halo}>${realm.text}</text>`);
  }
  for (const name of landNames) {
    const p = project(name.lon, name.lat);
    const size = name.size === 1 ? 20 : name.size === 2 ? 16 : 13;
    parts.push(`<text x="${p.x}" y="${p.y}" font-size="${size}" text-anchor="middle" letter-spacing="${name.size === 3 ? 2 : 6}" fill="${name.water ? ink.blueDeep : ink.ink}" ${name.water ? 'font-style="italic"' : ""} ${halo}>${name.text}</text>`);
  }
  for (const place of placeNames) {
    const p = project(place.lon, place.lat);
    parts.push(place.ruin
      ? `<path d="M${p.x - 3} ${p.y - 3}L${p.x + 3} ${p.y + 3}M${p.x + 3} ${p.y - 3}L${p.x - 3} ${p.y + 3}" stroke="${ink.ink}" stroke-width="1.3"/>`
      : `<circle cx="${p.x}" cy="${p.y}" r="2.6" fill="${ink.white}" stroke="${ink.ink}" stroke-width="1.1"/>`);
    parts.push(`<text x="${p.x + place.dx}" y="${p.y + place.dy}" font-size="12" text-anchor="${place.dx < -10 ? "end" : place.dx > 4 ? "start" : "middle"}" fill="${ink.ink}" ${halo}>${place.text}</text>`);
  }
  for (const note of edgeNotes) {
    const p = project(note.lon, note.lat);
    parts.push(`<text x="${p.x}" y="${p.y}" font-size="13" text-anchor="${note.anchor}" fill="${ink.redDeep}" ${halo}>${note.text}</text>`);
  }

  // The title as a mural's inscription panel: a tall red-edged strip read from the top down, with the
  // two scale bars beside it.
  const strip = { x: 404, y: 652, width: 64, height: 204 };
  const east = 300 * UNITS_PER_KM;
  const north = 300 * UNITS_PER_KM * STRETCH;
  parts.push(`<g transform="translate(${strip.x} ${strip.y})">
    <rect width="${strip.width}" height="${strip.height}" fill="${ink.white}" stroke="${ink.redDeep}" stroke-width="3"/>
    <rect x="5" y="5" width="${strip.width - 10}" height="${strip.height - 10}" fill="none" stroke="${ink.red}" stroke-width="0.8"/>
    <text x="${strip.width / 2}" y="18" font-size="46" fill="${ink.redDeep}" style="writing-mode: vertical-rl" text-anchor="start" letter-spacing="6">${sheetTitle}</text>
    <text x="${strip.width / 2}" y="124" font-size="13" fill="${ink.ink}" style="writing-mode: vertical-rl" text-anchor="start" letter-spacing="1">${sheetDate.split(" · ")[0]}</text>
  </g>`);
  const key = { x: strip.x + strip.width + 14, y: strip.y + 40 };
  parts.push(`<g transform="translate(${key.x} ${key.y})" fill="${ink.ink}">
    <line x1="0" y1="${north}" x2="${east}" y2="${north}" stroke="${ink.ink}" stroke-width="2"/>
    <line x1="0" y1="${north - 5}" x2="0" y2="${north + 5}" stroke="${ink.ink}" stroke-width="1.5"/><line x1="${east}" y1="${north - 5}" x2="${east}" y2="${north + 5}" stroke="${ink.ink}" stroke-width="1.5"/>
    <line x1="0" y1="0" x2="0" y2="${north}" stroke="${ink.ink}" stroke-width="2"/><line x1="-5" y1="0" x2="5" y2="0" stroke="${ink.ink}" stroke-width="1.5"/>
    <text x="${east + 8}" y="${north + 4}" font-size="11" ${halo}>东西三百公里</text>
    <text x="10" y="12" font-size="11" ${halo}>南北三百公里</text>
    <text x="10" y="${north - 46}" font-size="10.5" ${halo}>${sheetDate.split(" · ")[1]}</text>
    ${sheetNote.map((line, index) => `<text x="10" y="${north - 30 + index * 14}" font-size="10.5" ${halo}>${line}</text>`).join("")}
  </g>`);

  // The frame: a band of earth red set with pearls, the border the Sogdian weavers and the cave painters shared.
  const band = 16;
  const pearls = [];
  for (let x = band * 1.5; x < WIDTH - band; x += 14) pearls.push([x, band / 2], [x, HEIGHT - band / 2]);
  for (let y = band * 1.5; y < HEIGHT - band; y += 14) pearls.push([band / 2, y], [WIDTH - band / 2, y]);
  parts.push(`<path d="M0 0H${WIDTH}V${HEIGHT}H0ZM${band} ${band}V${HEIGHT - band}H${WIDTH - band}V${band}Z" fill="${ink.red}" fill-rule="evenodd"/>`);
  parts.push(pearls.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${ink.white}" stroke="${ink.redDeep}" stroke-width="0.8"/>`).join(""));
  parts.push(`<rect x="${band}" y="${band}" width="${WIDTH - band * 2}" height="${HEIGHT - band * 2}" fill="none" stroke="${ink.ink}" stroke-width="1.4"/>`);
  parts.push("</svg>");
  return parts.join("\n");
}

const PREVIEW = { crimson: "#c95d72", amber: "#d6a436", emerald: "#2f988c", cobalt: "#4769d0", violet: "#8659c4", obsidian: "#39414f", ivory: "#f3e9d2", rose: "#db82a5", gray: "#9a9488" };
function boardOverlay() {
  const byId = new Map(stations.map((station) => [station.id, station]));
  let overlay = "";
  for (const route of routes) {
    const a = byId.get(route.from);
    const b = byId.get(route.to);
    overlay += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#3a2d1d" stroke-width="12" stroke-linecap="round" opacity="0.55"/><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${PREVIEW[route.color]}" stroke-width="8" stroke-linecap="round" ${route.type === "tunnel" ? 'stroke-dasharray="3 6"' : route.type === "ferry" ? 'stroke-dasharray="16 6"' : ""}/>`;
  }
  for (const station of stations) {
    overlay += `<circle cx="${station.x}" cy="${station.y}" r="11" fill="#f8f5ef" stroke="#453221" stroke-width="3"/>`;
    overlay += `<text x="${station.x + station.dx}" y="${station.y + station.dy}" font-size="17" font-weight="700" text-anchor="${station.anchor}" stroke="#fff8ec" stroke-width="4" paint-order="stroke">${station.name}</text>`;
  }
  return overlay;
}

async function main() {
  const previewIndex = process.argv.indexOf("--preview");
  let svg = basemapSvg();
  if (previewIndex !== -1) svg = svg.replace(/<\/svg>$/, `${boardOverlay()}</svg>`);
  const require = createRequire(path.join(rootDir, "apps/web/package.json"));
  const { chromium } = require("@playwright/test");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: WIDTH * SCALE, height: HEIGHT * SCALE } });
  await page.setContent(`<body style="margin:0">${svg}</body>`);
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: "png" });
  await browser.close();
  if (previewIndex !== -1) {
    writeFileSync(process.argv[previewIndex + 1], png);
    return;
  }
  const pngPath = path.join(mkdtempSync(path.join(os.tmpdir(), "western-regions-basemap-")), "sheet.png");
  writeFileSync(pngPath, png);
  execFileSync("cwebp", ["-quiet", "-q", "78", "-m", "6", pngPath, "-o", outPath]);
  console.log(`wrote ${path.relative(rootDir, outPath)} (${Math.round(readFileSync(outPath).length / 1024)} KB)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
