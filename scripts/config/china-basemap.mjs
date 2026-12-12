// Draws the China basemap: the standard outline of the country on a paper sheet, with province lines,
// the great rivers and ranges, the capitals that are not stations, and the South China Sea inset.
//   pnpm --filter @hudson-hustle/game-data build
//   node scripts/config/china-basemap.mjs                   writes apps/web/public/basemaps/china-rivers-and-mountains-v1.webp
//   node scripts/config/china-basemap.mjs --preview out.png   also draws the routes on top, to check by eye
//   node scripts/config/china-basemap.mjs --style paper --out other.webp   another look (qinglv is the default; paper, ink)
// The outline is never drawn by hand and never stretched: scripts/config/china-outline.json holds the
// boundary data already projected to board units by china-outline-import.mjs, and this file only
// strokes and fills it. Rivers, ranges and names are decoration, placed by longitude and latitude
// through the same projection as the stations (china-map-source.mjs).
// The drawing is an SVG rendered by the Chromium that Playwright installs; `cwebp` writes the file.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { project, stations } from "./china-map-source.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outPath = path.join(rootDir, "apps/web/public/basemaps/china-rivers-and-mountains-v1.webp");
const outlinePath = path.join(rootDir, "scripts/config/china-outline.json");
/** The names on the sheet are set in LXGW WenKai, from the subset the app serves (see china-font-subset.mjs). */
const fontPath = path.join(rootDir, "apps/web/public/fonts/lxgw-wenkai-china-medium.woff2");
const WIDTH = 1200;
const HEIGHT = 900;
const SCALE = 4 / 3; // rendered at 1600 x 1200

/** The South China Sea inset: where it sits on the board and what it shows. */
export const inset = { x: 1042, y: 648, width: 148, height: 242, lon: [106.4, 120.2], lat: [2.5, 24.5] };

// Three looks for the same sheet. `qinglv` (blue-green) is the one the map ships with; the others are kept so the
// look can be changed without touching the geography.
export const styles = {
  paper: { ink: "#4a3a28", paper: "#efe6d0", sea: "#d6e2df", land: "#f7f0dc", neighbour: "#eadfc5", water: "#7fa3ad", hill: "#4a3a28", seaText: "#5f8590", grain: "0.35 0.27 0.16" },
  qinglv: { ink: "#3d4a3c", paper: "#e9ead8", sea: "#c3dbd6", land: "#edf0d8", neighbour: "#dfe2cc", water: "#4f97a3", hill: "#3f7d6c", seaText: "#3f7f88", grain: "0.2 0.3 0.25" },
  ink: { ink: "#3a3a3a", paper: "#f0ede5", sea: "#dde2e2", land: "#faf8f1", neighbour: "#e9e5db", water: "#8d9aa3", hill: "#3a3a3a", seaText: "#77858c", grain: "0.25 0.25 0.25" }
};

const pt = (lon, lat) => {
  const { x, y } = project(lon, lat);
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
};

/** A smooth line through points, as an SVG path. */
function smoothPath(points) {
  const p = [points[0], ...points, points.at(-1)];
  let d = `M${p[1][0]},${p[1][1]}`;
  for (let i = 1; i < p.length - 2; i += 1) {
    const [x0, y0] = p[i - 1];
    const [x1, y1] = p[i];
    const [x2, y2] = p[i + 1];
    const [x3, y3] = p[i + 2];
    d += ` C${(x1 + (x2 - x0) / 6).toFixed(1)},${(y1 + (y2 - y0) / 6).toFixed(1)} ${(x2 - (x3 - x1) / 6).toFixed(1)},${(y2 - (y3 - y1) / 6).toFixed(1)} ${x2},${y2}`;
  }
  return d;
}

// Rivers, as [longitude, latitude] from source to mouth. They are sketches for orientation, not survey lines.
const rivers = [
  { name: "黄河", width: 2.6, line: [[96.2, 35.0], [98.6, 34.6], [100.2, 35.8], [102.0, 35.9], [103.8, 36.06], [105.0, 37.5], [106.8, 39.4], [107.6, 40.8], [109.8, 40.6], [111.2, 40.2], [110.7, 38.0], [110.5, 35.7], [110.3, 34.6], [112.4, 34.9], [113.7, 34.92], [115.0, 35.3], [116.3, 36.2], [117.0, 36.72], [118.3, 37.5], [119.2, 37.8]] },
  { name: "长江", width: 3, line: [[91.0, 33.5], [94.8, 34.0], [97.3, 32.9], [99.0, 30.5], [99.5, 27.8], [100.3, 26.9], [101.8, 26.6], [103.4, 27.9], [104.6, 28.8], [106.55, 29.56], [108.4, 30.8], [110.9, 30.95], [111.3, 30.7], [112.3, 30.2], [113.1, 29.45], [114.3, 30.59], [115.9, 29.75], [117.0, 30.5], [118.4, 31.3], [118.8, 32.06], [120.0, 32.0], [121.8, 31.4]] },
  { name: "珠江", width: 2.2, line: [[104.0, 25.6], [106.5, 24.7], [108.2, 23.9], [110.1, 23.4], [111.3, 23.5], [112.5, 23.1], [113.5, 22.8]] },
  { name: "雅鲁藏布江", width: 2.2, line: [[82.2, 30.5], [85.0, 29.4], [88.9, 29.3], [91.0, 29.3], [93.2, 29.2], [94.6, 29.5], [95.0, 29.7]] },
  { name: "松花江", width: 2, line: [[124.6, 45.2], [126.63, 45.8], [128.6, 46.0], [130.4, 46.8], [132.4, 47.7]] },
  { name: "塔里木河", width: 1.8, line: [[80.6, 40.6], [82.6, 41.0], [84.6, 41.1], [86.6, 40.9], [88.0, 40.3]] }
];

// Mountain ranges, as the line their ridge follows. Drawn as a row of short hill strokes.
const ranges = [
  [[76.2, 40.4], [80.0, 41.9], [84.5, 43.1], [89.0, 43.4], [93.5, 43.2]], // Tian Shan
  [[77.0, 36.9], [81.0, 36.0], [86.0, 36.3], [91.0, 35.9], [96.5, 35.4]], // Kunlun
  [[80.6, 30.6], [83.6, 29.0], [86.4, 28.2], [89.4, 28.0], [92.4, 28.0]], // Himalaya
  [[95.5, 39.4], [98.8, 38.6], [101.8, 37.6]], // Qilian
  [[104.8, 34.2], [107.6, 33.9], [110.6, 33.9]], // Qinling
  [[113.3, 35.6], [113.8, 37.4], [114.4, 39.4]], // Taihang
  [[119.6, 44.6], [121.2, 47.6], [122.8, 50.6]], // Greater Khingan
  [[98.6, 31.2], [99.4, 28.8], [99.9, 26.6]], // Hengduan
  [[126.6, 41.6], [128.4, 43.0]], // Changbai
  [[116.6, 25.6], [117.9, 27.7]], // Wuyi
  [[110.6, 25.5], [113.9, 25.2]], // Nanling
  [[86.6, 48.4], [89.8, 47.0]] // Altai
];

// Names on the sheet. kind: "sea" (italic blue), "land" (large, pale), "river" (small blue), "city" (a
// provincial capital or port that is not a station, with a dot), "sight" (small, with a mark).
const N = (text, lon, lat, kind, options = {}) => ({ text, lon, lat, kind, ...options });
export const names = [
  N("渤海", 119.9, 38.7, "sea", { size: 12 }),
  N("黄海", 123.4, 35.3, "sea"),
  N("东海", 125.2, 29.2, "sea"),
  N("南海", 116.2, 19.6, "sea"),
  N("青藏高原", 87.0, 33.3, "land"),
  N("塔里木盆地", 82.2, 38.9, "land", { size: 17 }),
  N("内蒙古高原", 110.5, 43.4, "land", { size: 17 }),
  N("东北平原", 124.6, 47.6, "land", { size: 15 }),
  N("天山", 83.0, 43.5, "range"),
  N("昆仑山", 84.5, 35.6, "range"),
  N("喜马拉雅山", 82.6, 30.1, "range", { rotate: 24 }),
  N("秦岭", 105.9, 33.3, "range"),
  N("大兴安岭", 120.0, 49.2, "range"),
  N("黄河", 99.6, 34.7, "river"),
  N("长江", 116.9, 30.0, "river"),
  N("雅鲁藏布江", 87.2, 29.9, "river"),
  N("天津", 117.2, 39.13, "city", { dx: 7, dy: 4 }),
  N("石家庄", 114.5, 38.04, "city", { dx: -7, dy: 4, anchor: "end" }),
  N("长春", 125.32, 43.88, "city", { dx: 7, dy: 4 }),
  N("合肥", 117.28, 31.86, "city", { dx: -7, dy: -4, anchor: "end" }),
  N("杭州", 120.15, 30.27, "city", { dx: -7, dy: 12, anchor: "end" }),
  N("南昌", 115.86, 28.68, "city", { dx: 7, dy: 12 }),
  N("西宁", 101.78, 36.62, "city", { dx: -7, dy: 4, anchor: "end" }),
  N("银川", 106.23, 38.49, "city", { dx: -7, dy: 4, anchor: "end" }),
  N("大连", 121.62, 38.91, "city", { dx: 7, dy: -3 }),
  N("烟台", 121.4, 37.5, "city", { dx: 7, dy: 11 }),
  N("湛江", 110.36, 21.27, "city", { dx: -7, dy: 4, anchor: "end" }),
  N("高雄", 120.31, 22.63, "city", { dx: 7, dy: 10 }),
  N("澳门", 113.55, 22.19, "city", { dx: -6, dy: 11, anchor: "end" }),
  N("三亚", 109.51, 18.25, "city", { dx: -7, dy: 4, anchor: "end" }),
  N("珠穆朗玛峰", 86.93, 27.99, "sight", { dx: 9, dy: 6 }),
  N("钓鱼岛", 123.47, 25.74, "sight", { dx: 6, dy: -4, size: 10 }),
  N("赤尾屿", 124.56, 25.92, "sight", { dx: 6, dy: 9, size: 10 })
];
/** Names inside the South China Sea inset, by longitude and latitude within it. */
export const insetNames = [
  { text: "南海诸岛", title: true },
  { text: "东沙群岛", lon: 116.8, lat: 20.7 },
  { text: "西沙群岛", lon: 112.0, lat: 16.5 },
  { text: "中沙群岛", lon: 114.4, lat: 15.6 },
  { text: "黄岩岛", lon: 117.75, lat: 15.15 },
  { text: "南沙群岛", lon: 114.5, lat: 10.0 },
  { text: "曾母暗沙", lon: 112.3, lat: 3.97 }
];
export const sheetTitle = "中国 · 万里山河";
export const compassLetter = "北";

/** A row of small hill strokes along a ridge line. */
function hills(line) {
  const points = line.map(([lon, lat]) => pt(lon, lat));
  let out = "";
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const steps = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 15));
    for (let s = 0; s < steps; s += 1) {
      const x = x0 + ((x1 - x0) * (s + 0.5)) / steps;
      const y = y0 + ((y1 - y0) * (s + 0.5)) / steps;
      out += `<path d="M${(x - 6).toFixed(1)},${(y + 3).toFixed(1)} L${x.toFixed(1)},${(y - 4).toFixed(1)} L${(x + 6).toFixed(1)},${(y + 3).toFixed(1)}"/>`;
    }
  }
  return out;
}

const ringPath = (ring) => `M${ring.map(([x, y]) => `${x},${y}`).join("L")}Z`;
const linePath = (line) => `M${line.map(([x, y]) => `${x},${y}`).join("L")}`;

export function insetPoint(lon, lat) {
  return [
    inset.x + ((lon - inset.lon[0]) / (inset.lon[1] - inset.lon[0])) * inset.width,
    inset.y + ((inset.lat[1] - lat) / (inset.lat[1] - inset.lat[0])) * inset.height
  ];
}

export function basemapSvg(styleName = "qinglv") {
  if (!existsSync(outlinePath)) {
    throw new Error("scripts/config/china-outline.json is missing; make it with china-outline-import.mjs");
  }
  const { ink, paper, sea, land, neighbour, water, hill, seaText, grain } = styles[styleName];
  const outline = JSON.parse(readFileSync(outlinePath, "utf8"));
  const font = readFileSync(fontPath).toString("base64");
  const landPath = outline.land.map(ringPath).join("");
  const neighbourPath = outline.neighbours.map(ringPath).join("");
  const provincePath = outline.provinceLines.map(linePath).join("");
  const dashPath = outline.dashLines.map(linePath).join("");
  const islandDots = outline.islands.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2"/>`).join("");
  const text = (name) => {
    const [x, y] = pt(name.lon, name.lat);
    const rotate = name.rotate ? ` transform="rotate(${name.rotate} ${x} ${y})"` : "";
    if (name.kind === "sea") return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${name.size ?? 15}" fill="${seaText}" letter-spacing="3" font-style="italic"${rotate}>${name.text}</text>`;
    if (name.kind === "land") return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${name.size ?? 20}" fill="${ink}" opacity="0.3" letter-spacing="6">${name.text}</text>`;
    if (name.kind === "range") return `<text x="${x}" y="${y}" text-anchor="middle" font-size="11" fill="${ink}" opacity="0.55" letter-spacing="2"${rotate}>${name.text}</text>`;
    if (name.kind === "river") return `<text x="${x}" y="${y}" text-anchor="middle" font-size="11" fill="${seaText}" opacity="0.95">${name.text}</text>`;
    const mark = name.kind === "city" ? `<circle cx="${x}" cy="${y}" r="2.6" fill="${paper}" stroke="${ink}" stroke-width="1.1" opacity="0.75"/>` : name.text === "珠穆朗玛峰" ? `<path d="M${x - 5},${y + 4} L${x},${y - 5} L${x + 5},${y + 4} Z" fill="none" stroke="${ink}" stroke-width="1.2" opacity="0.7"/>` : "";
    return `${mark}<text x="${x + (name.dx ?? 0)}" y="${y + (name.dy ?? 0)}" text-anchor="${name.anchor ?? "start"}" font-size="${name.size ?? 11}" fill="${ink}" opacity="0.7">${name.text}</text>`;
  };
  // A station pushed well away from its city gets a thin line back to where the city really is.
  const leaders = stations
    .filter((station) => Math.hypot(station.x - station.realX, station.y - station.realY) >= 25)
    .map((station) => `<line x1="${station.x}" y1="${station.y}" x2="${station.realX}" y2="${station.realY}" stroke="${ink}" stroke-width="1" opacity="0.6"/><circle cx="${station.realX}" cy="${station.realY}" r="2" fill="${ink}" opacity="0.7"/>`)
    .join("");
  const [lakeX, lakeY] = pt(100.2, 36.9);
  const insetText = insetNames
    .map((name) => {
      if (name.title) return `<text x="${inset.x + inset.width / 2}" y="${inset.y + inset.height - 7}" text-anchor="middle" font-size="11" fill="${ink}" opacity="0.8" letter-spacing="2">${name.text}</text>`;
      const [x, y] = insetPoint(name.lon, name.lat);
      return `<text x="${x.toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="8.5" fill="${ink}" opacity="0.75">${name.text}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH * SCALE}" height="${HEIGHT * SCALE}">
<defs>
  <style>@font-face{font-family:"Sheet";src:url(data:font/woff2;base64,${font}) format("woff2");} text{font-family:"Sheet","Kaiti SC",serif;}</style>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 ${grain.split(" ")[0]}  0 0 0 0 ${grain.split(" ")[1]}  0 0 0 0 ${grain.split(" ")[2]}  0 0 0 0.07 0"/></filter>
  <filter id="wash" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="5"/></filter>
  <clipPath id="insetClip"><rect x="${inset.x}" y="${inset.y}" width="${inset.width}" height="${inset.height}"/></clipPath>
  <clipPath id="landClip"><path d="${landPath}"/></clipPath>
</defs>
<rect width="${WIDTH}" height="${HEIGHT}" fill="${sea}"/>
<path d="${neighbourPath}" fill="${neighbour}" stroke="${neighbour}" stroke-width="0.8"/>
<path d="${landPath}" fill="none" stroke="${paper}" stroke-width="14" stroke-linejoin="round" opacity="0.55" filter="url(#wash)"/>
<path d="${landPath}" fill="${land}"/>
<g clip-path="url(#landClip)">
  <path d="${landPath}" fill="none" stroke="${hill}" stroke-width="10" opacity="0.1" filter="url(#wash)"/>
  <g fill="none" stroke="${hill}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity="0.34">${ranges.map(hills).join("")}</g>
  <g fill="none" stroke="${water}" stroke-linecap="round" opacity="0.75">${rivers.map((river) => `<path d="${smoothPath(river.line.map(([lon, lat]) => pt(lon, lat)))}" stroke-width="${river.width}"/>`).join("")}</g>
  <ellipse cx="${lakeX}" cy="${lakeY}" rx="7" ry="4" fill="${water}" opacity="0.6"/>
</g>
<path d="${provincePath}" fill="none" stroke="${ink}" stroke-width="0.7" stroke-dasharray="4 3" opacity="0.36"/>
<path d="${landPath}" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round" opacity="0.8"/>
<g fill="${ink}" opacity="0.8">${islandDots}</g>
<path d="${dashPath}" fill="none" stroke="${ink}" stroke-width="1.6" opacity="0.8"/>
${leaders}
${names.map(text).join("")}
<g>
  <rect x="${inset.x}" y="${inset.y}" width="${inset.width}" height="${inset.height}" fill="${sea}" stroke="${ink}" stroke-width="1.4"/>
  <g clip-path="url(#insetClip)">
    <path d="${outline.insetNeighbours.map(ringPath).join("")}" fill="${neighbour}"/>
    <path d="${outline.insetLand.map(ringPath).join("")}" fill="${land}" stroke="${ink}" stroke-width="0.8"/>
    <path d="${outline.insetDashLines.map(linePath).join("")}" fill="none" stroke="${ink}" stroke-width="1.4" opacity="0.85"/>
    <g fill="${ink}" opacity="0.85">${outline.insetIslands.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9"/>`).join("")}</g>
  </g>
  <rect x="${inset.x}" y="${inset.y}" width="${inset.width}" height="${inset.height}" fill="none" stroke="${ink}" stroke-width="1.4"/>
  ${insetText}
</g>
<g transform="translate(40 56)">
  <text x="0" y="0" font-size="30" fill="${ink}" opacity="0.85" letter-spacing="4">${sheetTitle}</text>
  <line x1="0" y1="12" x2="250" y2="12" stroke="${ink}" stroke-width="1.2" opacity="0.5"/>
</g>
<g transform="translate(1150 70)" opacity="0.7"><path d="M0,-26 L7,8 L0,2 L-7,8 Z" fill="${ink}"/><text x="0" y="26" text-anchor="middle" font-size="13" fill="${ink}">${compassLetter}</text></g>
<rect width="${WIDTH}" height="${HEIGHT}" filter="url(#grain)"/>
</svg>`;
}

/** The routes and station names as the board draws them, for checking the sheet by eye. */
async function boardOverlay() {
  const data = await import(path.join(rootDir, "packages/game-data/dist/index.js"));
  const map = data.getHudsonHustleMapByConfigId("china");
  let overlay = "";
  for (const route of map.routes) {
    for (const space of data.routeSpaces(route, map)) {
      overlay += `<polyline points="${space.points.map((point) => `${point.x},${point.y}`).join(" ")}" fill="none" stroke="#3a2f22" stroke-width="13" stroke-linecap="round" opacity="0.8"/>`;
    }
  }
  for (const city of map.cities) {
    const box = data.labelBox(city);
    overlay += `<circle cx="${city.x}" cy="${city.y}" r="12" fill="#f8f5ef" stroke="#453221" stroke-width="3"/>`;
    overlay += `<rect x="${box.left}" y="${box.top}" width="${box.right - box.left}" height="${box.bottom - box.top}" fill="#fff8ec" opacity="0.8"/>`;
    overlay += `<text x="${(box.left + box.right) / 2}" y="${box.bottom - 5}" text-anchor="middle" font-size="17" font-weight="700">${city.label ?? city.name}</text>`;
  }
  return overlay;
}

async function main() {
  const previewIndex = process.argv.indexOf("--preview");
  const styleIndex = process.argv.indexOf("--style");
  const styleName = styleIndex === -1 ? "qinglv" : process.argv[styleIndex + 1];
  if (!styles[styleName]) throw new Error(`--style takes one of ${Object.keys(styles).join(", ")}`);
  let svg = basemapSvg(styleName);
  if (previewIndex !== -1) {
    svg = svg.replace(/<\/svg>$/, `${await boardOverlay()}</svg>`);
  }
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
  const outIndex = process.argv.indexOf("--out");
  const target = outIndex === -1 ? outPath : path.resolve(process.argv[outIndex + 1]);
  const pngPath = path.join(mkdtempSync(path.join(os.tmpdir(), "china-basemap-")), "sheet.png");
  writeFileSync(pngPath, png);
  execFileSync("cwebp", ["-quiet", "-q", "78", "-m", "6", pngPath, "-o", target]);
  console.log(`wrote ${path.relative(rootDir, target)} (${Math.round(readFileSync(target).length / 1024)} KB)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
