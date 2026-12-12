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

const ink = { paper: "#efe4c8", paperEdge: "#e2d3ad", range: "#c9b48a", rangeLine: "#a48d62", sand: "#e6cf96", sandDot: "#c2a25c", plateau: "#e6d9b8", water: "#8fb3b0", waterLine: "#5f8f8f", grid: "#cdbb93", name: "#6f5b3a", faint: "#9c865c", red: "#8a3b24" };

const point = ([lon, lat]) => { const p = project(lon, lat); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; };
const pathOf = (lines, close) => lines.map((line) => `M${line.map(point).join("L")}${close ? "Z" : ""}`).join("");

// Which Natural Earth regions are drawn, and how.
const RANGES = new Set(["TIAN SHAN", "KUNLUN MOUNTAINS", "ALTUN MTS.", "QUILIAN MOUNTAINS", "PAMIRS", "HINDU KUSH", "KARAKORAM RA.", "HIMALAYAS", "ALTAY MOUNTAINS", "Borohoro Mts.", "Alataw Mts.", "Karatau Range", "Qinling Mountains", "Yin Mts.", "Kopet Dag Mts .", "Paropamisus Ra.", "Sulaiman Ra.", "Tarbagatay Ra.", "Hangayn Mts.", "Salt Ra.", "Siwalik Hills", "Lüliang Mts."]);
const DESERTS = new Set(["TAKLIMAKAN DESERT", "GOBI DESERT", "GARAGUM DESERT", "QIZILQUM DESERT", "Mu Us Desert", "BETPAQDALA DESERT", "Rigestan", "Margo Desert", "THAR DESERT", "LUT DESERT"]);
const PLATEAUS = new Set(["PLATEAU OF TIBET"]);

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
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH * SCALE}" height="${HEIGHT * SCALE}" viewBox="0 0 ${WIDTH} ${HEIGHT}" font-family="'Kaiti SC','STKaiti','Songti SC',serif">`);
  parts.push(`<defs>
    <radialGradient id="paper" cx="50%" cy="45%" r="75%"><stop offset="0%" stop-color="${ink.paper}"/><stop offset="100%" stop-color="${ink.paperEdge}"/></radialGradient>
    <pattern id="sand" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.8" fill="${ink.sandDot}"/><circle cx="6.5" cy="6.5" r="0.8" fill="${ink.sandDot}"/></pattern>
    <pattern id="peaks" width="16" height="12" patternUnits="userSpaceOnUse"><path d="M1 10 L5 3 L9 10 M9 6 L12 1.5 L15 6" fill="none" stroke="${ink.rangeLine}" stroke-width="1" stroke-linejoin="round"/></pattern>
  </defs>`);
  parts.push(`<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#paper)"/>`);

  for (const region of geo.regions) {
    if (PLATEAUS.has(region.name)) parts.push(`<path d="${pathOf(region.lines, true)}" fill="${ink.plateau}" opacity="0.55"/>`);
  }
  for (const region of geo.regions) {
    if (DESERTS.has(region.name)) parts.push(`<path d="${pathOf(region.lines, true)}" fill="${ink.sand}" opacity="0.5"/><path d="${pathOf(region.lines, true)}" fill="url(#sand)" opacity="0.7"/>`);
  }
  for (const playa of geo.playas) parts.push(`<path d="${pathOf(playa.lines, true)}" fill="${ink.sand}" opacity="0.45"/>`);
  for (const region of geo.regions) {
    if (RANGES.has(region.name)) parts.push(`<path d="${pathOf(region.lines, true)}" fill="${ink.range}" opacity="0.38"/><path d="${pathOf(region.lines, true)}" fill="url(#peaks)" opacity="0.8"/>`);
  }

  for (const river of geo.rivers) {
    const width = river.rank <= 3 ? 2.2 : river.rank <= 6 ? 1.6 : 1.1;
    parts.push(`<path d="${pathOf(river.lines, false)}" fill="none" stroke="${ink.waterLine}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>`);
  }
  // The historic lakes go under the present ones, so the Aral Sea is whole and Lop Nur holds water.
  for (const lake of [...geo.historicLakes, ...geo.lakes]) parts.push(`<path d="${pathOf(lake.lines, true)}" fill="${ink.water}" stroke="${ink.waterLine}" stroke-width="0.8"/>`);

  // Graticule every five degrees, numbered along the top and the left edge.
  for (let lon = 65; lon <= 110; lon += 5) {
    const top = project(lon, 47.5);
    const bottom = project(lon, 26.5);
    parts.push(`<line x1="${top.x}" y1="0" x2="${bottom.x}" y2="${HEIGHT}" stroke="${ink.grid}" stroke-width="0.7" stroke-dasharray="2 4"/>`);
    parts.push(`<text x="${top.x + 3}" y="13" font-size="10" fill="${ink.faint}">东经 ${lon}°</text>`);
  }
  for (let lat = 30; lat <= 45; lat += 5) {
    const left = project(57, lat);
    parts.push(`<line x1="0" y1="${left.y}" x2="${WIDTH}" y2="${left.y}" stroke="${ink.grid}" stroke-width="0.7" stroke-dasharray="2 4"/>`);
    parts.push(`<text x="5" y="${left.y - 4}" font-size="10" fill="${ink.faint}">北纬 ${lat}°</text>`);
  }

  for (const realm of realmNames) {
    const p = project(realm.lon, realm.lat);
    parts.push(`<text x="${p.x}" y="${p.y}" font-size="21" text-anchor="middle" letter-spacing="9" fill="${ink.red}" opacity="0.34">${realm.text}</text>`);
  }
  for (const name of landNames) {
    const p = project(name.lon, name.lat);
    const size = name.size === 1 ? 20 : name.size === 2 ? 16 : 13;
    parts.push(`<text x="${p.x}" y="${p.y}" font-size="${size}" text-anchor="middle" letter-spacing="${name.size === 3 ? 2 : 6}" fill="${name.water ? ink.waterLine : ink.name}" ${name.water ? 'font-style="italic"' : ""} opacity="0.9">${name.text}</text>`);
  }
  for (const place of placeNames) {
    const p = project(place.lon, place.lat);
    parts.push(place.ruin
      ? `<path d="M${p.x - 3} ${p.y - 3}L${p.x + 3} ${p.y + 3}M${p.x + 3} ${p.y - 3}L${p.x - 3} ${p.y + 3}" stroke="${ink.name}" stroke-width="1.2"/>`
      : `<circle cx="${p.x}" cy="${p.y}" r="2.4" fill="none" stroke="${ink.name}" stroke-width="1.1"/>`);
    parts.push(`<text x="${p.x + place.dx}" y="${p.y + place.dy}" font-size="12" text-anchor="${place.dx < -10 ? "end" : place.dx > 4 ? "start" : "middle"}" fill="${ink.name}">${place.text}</text>`);
  }
  for (const note of edgeNotes) {
    const p = project(note.lon, note.lat);
    parts.push(`<text x="${p.x}" y="${p.y}" font-size="13" text-anchor="${note.anchor}" fill="${ink.red}" opacity="0.85">${note.text}</text>`);
  }

  // Title, date and the two scale bars, on the empty plateau.
  const box = { x: 392, y: 668, width: 262, height: 178 };
  const east = 300 * UNITS_PER_KM;
  const north = 300 * UNITS_PER_KM * STRETCH;
  parts.push(`<g transform="translate(${box.x} ${box.y})">
    <rect width="${box.width}" height="${box.height}" fill="${ink.paper}" opacity="0.82" stroke="${ink.name}" stroke-width="1.2"/>
    <rect x="4" y="4" width="${box.width - 8}" height="${box.height - 8}" fill="none" stroke="${ink.name}" stroke-width="0.5"/>
    <text x="22" y="62" font-size="50" letter-spacing="10" fill="${ink.red}">${sheetTitle}</text>
    <text x="22" y="88" font-size="14" letter-spacing="2" fill="${ink.name}">${sheetDate}</text>
    <line x1="22" y1="112" x2="${22 + east}" y2="112" stroke="${ink.name}" stroke-width="2"/>
    <line x1="22" y1="107" x2="22" y2="117" stroke="${ink.name}" stroke-width="1.5"/><line x1="${22 + east}" y1="107" x2="${22 + east}" y2="117" stroke="${ink.name}" stroke-width="1.5"/>
    <text x="${22 + east / 2}" y="128" font-size="11" text-anchor="middle" fill="${ink.name}">东西 三百公里</text>
    <line x1="${box.width - 26}" y1="${box.height - 16 - north}" x2="${box.width - 26}" y2="${box.height - 16}" stroke="${ink.name}" stroke-width="2"/>
    <line x1="${box.width - 31}" y1="${box.height - 16 - north}" x2="${box.width - 21}" y2="${box.height - 16 - north}" stroke="${ink.name}" stroke-width="1.5"/><line x1="${box.width - 31}" y1="${box.height - 16}" x2="${box.width - 21}" y2="${box.height - 16}" stroke="${ink.name}" stroke-width="1.5"/>
    <text x="${box.width - 36}" y="${box.height - 20}" font-size="11" text-anchor="end" fill="${ink.name}">南北 三百公里</text>
    ${sheetNote.map((line, index) => `<text x="22" y="${150 + index * 15}" font-size="10.5" fill="${ink.name}">${line}</text>`).join("")}
  </g>`);
  parts.push(`<rect x="6" y="6" width="${WIDTH - 12}" height="${HEIGHT - 12}" fill="none" stroke="${ink.name}" stroke-width="1.5" opacity="0.6"/>`);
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
