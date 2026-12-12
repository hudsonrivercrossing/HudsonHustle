// Draws the basemap of the Eurasia map: apps/web/public/basemaps/eurasia-ring-732-v1.webp
//   node scripts/config/eurasia-ring-basemap.mjs                  writes the webp
//   node scripts/config/eurasia-ring-basemap.mjs --preview a.png  the same sheet with stations and routes on top
// The coast, rivers, lakes, ranges and deserts are Natural Earth shapes (scripts/config/eurasia-ring-geodata.json,
// made by eurasia-ring-geodata-import.mjs) put through the same `project` the stations use: one scale
// east-west, the land band taller and the sea band shorter north-south. Nothing is bent to fit; a
// coast that crosses the break latitude only changes slope there. The Aral Sea and Lop Nur are drawn full.
// Painted like the Western Regions sheet, in the mineral colours of a Dunhuang wall, but here the sea
// has most of the wall.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { board, BREAK, LAND_STRETCH, project, routes, SEA_STRETCH, stations, UNITS_PER_KM } from "./eurasia-ring-map-source.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outPath = path.join(rootDir, "apps/web/public/basemaps/eurasia-ring-732-v1.webp");
const geo = JSON.parse(readFileSync(path.join(rootDir, "scripts/config/eurasia-ring-geodata.json"), "utf8"));
const WIDTH = board.width;
const HEIGHT = board.height;
const SCALE = 2;

// The mineral colours of a Dunhuang wall: plaster buff for the ground, earth red (土红), azurite (石青),
// malachite (石绿), white and ink. No other map in the game is painted in these.
const ink = { paper: "#e2c79c", paperEdge: "#cfae7c", red: "#a3422a", redDeep: "#7c2f1e", blue: "#2c5d88", blueDeep: "#1f4567", green: "#4c8c6b", greenDeep: "#356b50", white: "#f6ecd6", ochre: "#b98a4a", ink: "#2b2017", grid: "#b99a6a", sea: "#7fa6b6", seaDeep: "#5d8aa0" };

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

// Tang names for lands and waters, by longitude and latitude. size: 1 large, 2 medium, 3 small.
export const landNames = [
  { text: "天山", lon: 82.5, lat: 43.6, size: 3 },
  { text: "葱岭", lon: 72.6, lat: 37.6, size: 3 },
  { text: "大流沙", lon: 84.5, lat: 39.2, size: 3 },
  { text: "涨海", lon: 113.5, lat: 9.5, size: 1, water: true }
];
export const placeNames = [];
// Who held what in 732: written on the land, with no line drawn round it.
export const realmNames = [
  { text: "唐", lon: 114.2, lat: 31.2 },
  { text: "吐蕃", lon: 88.0, lat: 32.6 },
  { text: "突厥", lon: 100.0, lat: 45.6 },
  { text: "突骑施", lon: 78.5, lat: 45.3 },
  { text: "天竺", lon: 78.5, lat: 20.5 },
  { text: "大食", lon: 42.5, lat: 26.0 },
  { text: "波斯故地", lon: 56.0, lat: 32.4 }
];
export const edgeNotes = [];
export const sheetTitle = "丝路";
export const sheetDate = "开元二十年 · 公元七三二年";
export const sheetNote = ["北纬二十八度以北，南北向放大", "以南，南北向缩小"];

function basemapSvg() {
  const random = scatter(732);
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH * SCALE}" height="${HEIGHT * SCALE}" viewBox="0 0 ${WIDTH} ${HEIGHT}" font-family="'Kaiti SC','STKaiti','Songti SC',serif">`);
  parts.push(`<defs>
    <radialGradient id="paper" cx="50%" cy="45%" r="78%"><stop offset="0%" stop-color="${ink.paper}"/><stop offset="100%" stop-color="${ink.paperEdge}"/></radialGradient>
    <filter id="plaster" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.16  0 0 0 0.55 -0.12"/></filter>
  </defs>`);
  // The sea first, with a scatter of wave strokes; then the land over it.
  parts.push(`<rect width="${WIDTH}" height="${HEIGHT}" fill="${ink.sea}"/>`);
  for (let y = 30; y < HEIGHT; y += 17) {
    for (let x = 20 + (Math.round(y / 17) % 2) * 15; x < WIDTH; x += 30) {
      const wx = x + (random() - 0.5) * 8;
      const wy = y + (random() - 0.5) * 5;
      parts.push(`<path d="M${wx - 7} ${wy}q3.5 -4 7 0t7 0" fill="none" stroke="${ink.seaDeep}" stroke-width="1" stroke-linecap="round" opacity="0.6"/>`);
    }
  }
  const coast = pathOf(geo.land, true);
  parts.push(`<path d="${coast}" fill="${ink.white}" stroke="${ink.white}" stroke-width="5" stroke-linejoin="round" opacity="0.55"/>`);
  parts.push(`<path d="${coast}" fill="url(#paper)" stroke="${ink.blueDeep}" stroke-width="1.1" stroke-linejoin="round"/>`);
  parts.push(`<clipPath id="land"><path d="${coast}"/></clipPath><rect width="${WIDTH}" height="${HEIGHT}" filter="url(#plaster)" opacity="0.5" clip-path="url(#land)"/>`);

  // The high plateau, a cool wash; the deserts, earth red with dunes.
  for (const region of geo.regions) {
    if (PLATEAUS.has(region.name)) parts.push(`<path d="${pathOf(region.lines, true)}" fill="${ink.green}" opacity="0.1"/>`);
  }
  for (const region of geo.regions) {
    if (!DESERTS.has(region.name)) continue;
    parts.push(`<path d="${pathOf(region.lines, true)}" fill="${ink.red}" opacity="0.2"/>`);
    for (const [x, y] of fill(region.lines, 24, random)) parts.push(dune(x, y, 4 + random() * 2));
  }
  for (const playa of geo.playas) parts.push(`<path d="${pathOf(playa.lines, true)}" fill="${ink.white}" opacity="0.4"/>`);

  for (const river of geo.rivers) {
    const width = river.rank <= 2 ? 2 : 1.3;
    parts.push(`<path d="${pathOf(river.lines, false)}" fill="none" stroke="${ink.blue}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>`);
  }
  // The historic lakes go under the present ones, so the Aral Sea is whole and Lop Nur holds water.
  for (const lake of [...geo.historicLakes, ...geo.lakes]) parts.push(`<path d="${pathOf(lake.lines, true)}" fill="${ink.blue}" stroke="${ink.blueDeep}" stroke-width="1"/><path d="${pathOf(lake.lines, true)}" fill="none" stroke="${ink.white}" stroke-width="0.6" opacity="0.5" transform="translate(0 -1.2)"/>`);

  // The ranges, peak by peak, far ones first.
  const peaks = [];
  for (const region of geo.regions) {
    if (!RANGES.has(region.name)) continue;
    const high = HIGH_RANGES.has(region.name);
    for (const [x, y] of fill(region.lines, high ? 21 : 26, random)) peaks.push([x, y, (high ? 11 : 8) + random() * 4, random() > 0.6]);
  }
  peaks.sort((a, b) => a[1] - b[1]);
  parts.push(`<g opacity="0.72">${peaks.map(([x, y, size, tall]) => peak(x, y, size, tall)).join("")}</g>`);

  // Graticule every ten degrees; the break latitude is drawn as a plain line and named.
  for (let lon = 30; lon <= 110; lon += 10) {
    const top = project(lon, 47);
    parts.push(`<line x1="${top.x}" y1="0" x2="${top.x}" y2="${HEIGHT}" stroke="${ink.ink}" stroke-width="0.6" stroke-dasharray="1 5" opacity="0.45"/>`);
    parts.push(`<text x="${top.x + 3}" y="33" font-size="10" fill="${ink.ink}" opacity="0.75">东经 ${lon}°</text>`);
  }
  for (let lat = 0; lat <= 40; lat += 10) {
    const left = project(27, lat);
    parts.push(`<line x1="0" y1="${left.y}" x2="${WIDTH}" y2="${left.y}" stroke="${ink.ink}" stroke-width="0.6" stroke-dasharray="1 5" opacity="0.45"/>`);
    parts.push(`<text x="24" y="${left.y - 4}" font-size="10" fill="${ink.ink}" opacity="0.75">${lat === 0 ? "赤道" : `北纬 ${lat}°`}</text>`);
  }
  const seam = project(27, BREAK).y;
  parts.push(`<line x1="0" y1="${seam}" x2="${WIDTH}" y2="${seam}" stroke="${ink.redDeep}" stroke-width="0.8" stroke-dasharray="6 4" opacity="0.6"/>`);
  parts.push(`<text x="150" y="${seam - 4}" font-size="10" text-anchor="start" fill="${ink.redDeep}">北纬 ${BREAK}°：此线以北南北放大，以南缩小</text>`);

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

  // The title as a mural's inscription panel, and three scale bars: one east-west, and one north-south
  // for each band, all for the same five hundred kilometres.
  const strip = { x: 92, y: 662, width: 64, height: 204 };
  const east = 500 * UNITS_PER_KM;
  parts.push(`<g transform="translate(${strip.x} ${strip.y})">
    <rect width="${strip.width}" height="${strip.height}" fill="${ink.white}" stroke="${ink.redDeep}" stroke-width="3"/>
    <rect x="5" y="5" width="${strip.width - 10}" height="${strip.height - 10}" fill="none" stroke="${ink.red}" stroke-width="0.8"/>
    <text x="${strip.width / 2}" y="18" font-size="46" fill="${ink.redDeep}" style="writing-mode: vertical-rl" text-anchor="start" letter-spacing="6">${sheetTitle}</text>
    <text x="${strip.width / 2}" y="124" font-size="13" fill="${ink.ink}" style="writing-mode: vertical-rl" text-anchor="start" letter-spacing="1">${sheetDate.split(" · ")[0]}</text>
  </g>`);
  const key = { x: strip.x + strip.width + 16, y: strip.y + 8 };
  const bars = [["东西五百公里", east, true], ["陆上南北五百公里", east * LAND_STRETCH, false], ["海上南北五百公里", east * SEA_STRETCH, false]];
  parts.push(`<g transform="translate(${key.x} ${key.y})" fill="${ink.ink}">
    <rect x="-8" y="-8" width="252" height="208" fill="${ink.white}" opacity="0.78" stroke="${ink.redDeep}" stroke-width="1"/>
    <line x1="0" y1="14" x2="${east}" y2="14" stroke="${ink.ink}" stroke-width="2.4"/><text x="${east + 8}" y="18" font-size="11">${bars[0][0]}</text>
    <line x1="6" y1="34" x2="6" y2="${34 + bars[1][1]}" stroke="${ink.ink}" stroke-width="2.4"/><text x="14" y="${34 + bars[1][1] / 2 + 4}" font-size="11">${bars[1][0]}</text>
    <line x1="150" y1="34" x2="150" y2="${34 + bars[2][1]}" stroke="${ink.ink}" stroke-width="2.4"/><text x="158" y="${34 + bars[2][1]}" font-size="11">${bars[2][0]}</text>
    <text x="0" y="${178}" font-size="10">${sheetDate.split(" · ")[1]}。${sheetNote[0]}，</text>
    <text x="0" y="${192}" font-size="10">${sheetNote[1]}。咸海按当时的水面画。</text>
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
  const pngPath = path.join(mkdtempSync(path.join(os.tmpdir(), "eurasia-ring-basemap-")), "sheet.png");
  writeFileSync(pngPath, png);
  execFileSync("cwebp", ["-quiet", "-q", "78", "-m", "6", pngPath, "-o", outPath]);
  console.log(`wrote ${path.relative(rootDir, outPath)} (${Math.round(readFileSync(outPath).length / 1024)} KB)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
