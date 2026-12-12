// Draws the Japan 1988 basemap: the four main islands, the seas and straits, the ranges the tunnels
// go under, and Okinawa in an inset, under the routes and stations.
//   pnpm --filter @hudson-hustle/game-data build
//   node scripts/config/japan-basemap.mjs                   writes apps/web/public/basemaps/japan-1988-v1.webp
//   node scripts/config/japan-basemap.mjs --preview out.png   also draws the routes on top, to check by eye
// The board is a diagram: stations are placed by hand (japan-map-source.mjs), turned about 20 degrees
// clockwise from north-up, with western Honshu enlarged. The coastline here is entered as latitude and
// longitude at the coarseness of a small-scale sheet, projected the same way, and then pulled toward
// wherever the nearby stations were moved, so every station stays on its own piece of land.
// The drawing is an SVG rendered by the Chromium that Playwright installs; `cwebp` writes the file.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { stations } from "./japan-map-source.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outPath = path.join(rootDir, "apps/web/public/basemaps/japan-1988-v1.webp");
/** The names on the sheet are set in Klee One, from the subset the app serves (see japan-font-subset.mjs). */
const fontPath = path.join(rootDir, "apps/web/public/fonts/klee-one-japan-semibold.woff2");
const WIDTH = 1200;
const HEIGHT = 900;
const SCALE = 4 / 3; // rendered at 1600 x 1200
const TURN = (20 * Math.PI) / 180;

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}
const random = seededRandom(1988);

/** Latitude and longitude to the sheet before any station was moved: kilometres from a middle point, turned. */
function project(lat, lon) {
  const east = (lon - 137) * 88.5;
  const north = (lat - 37.5) * 111;
  const along = east * Math.cos(TURN) + north * Math.sin(TURN);
  const across = -east * Math.sin(TURN) + north * Math.cos(TURN);
  return [150 + (along + 775) * 0.615, 835 - (across + 425) * 0.83];
}

const anchors = stations
  .filter((station) => station.id !== "naha")
  .map((station) => {
    const [x, y] = project(station.lat, station.lon);
    return { x, y, dx: station.x - x, dy: station.y - y };
  });

/** Where a real place lands on the board: its projection, moved the way the stations near it were moved. */
function place(lat, lon) {
  const [x, y] = project(lat, lon);
  let dx = 0;
  let dy = 0;
  let total = 0;
  for (const anchor of anchors) {
    const weight = 1 / (Math.hypot(x - anchor.x, y - anchor.y) ** 3 + 2000);
    dx += anchor.dx * weight;
    dy += anchor.dy * weight;
    total += weight;
  }
  return [x + dx / total, y + dy / total];
}

/** A coast given as a few corner points, with points added along each side so it bends smoothly when moved. */
function coastline(points) {
  const out = [];
  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length];
    const steps = Math.max(1, Math.round(Math.hypot((next[0] - point[0]) * 111, (next[1] - point[1]) * 88.5) / 28));
    for (let step = 0; step < steps; step += 1) {
      const t = step / steps;
      out.push(place(point[0] + (next[0] - point[0]) * t, point[1] + (next[1] - point[1]) * t));
    }
  });
  return out;
}

function smoothPath(points, closed = false) {
  const p = closed ? [points.at(-1), ...points, points[0], points[1]] : [points[0], ...points, points.at(-1)];
  let d = `M${p[1][0].toFixed(1)},${p[1][1].toFixed(1)}`;
  for (let i = 1; i < p.length - 2; i += 1) {
    const [x0, y0] = p[i - 1];
    const [x1, y1] = p[i];
    const [x2, y2] = p[i + 1];
    const [x3, y3] = p[i + 2];
    d += ` C${(x1 + (x2 - x0) / 6).toFixed(1)},${(y1 + (y2 - y0) / 6).toFixed(1)} ${(x2 - (x3 - x1) / 6).toFixed(1)},${(y2 - (y3 - y1) / 6).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
  }
  return closed ? `${d} Z` : d;
}

// Coasts as [latitude, longitude], clockwise. Entered by hand; good for knowing an island by its outline.
const islands = {
  // From Shimonoseki up the Japan Sea side, round Shimokita, down the Pacific side and back along the Inland Sea.
  honshu: [[33.95,130.9],[34.35,130.9],[34.45,131.4],[34.9,132.1],[35.4,132.65],[35.6,133.1],[35.5,133.4],[35.55,134.2],[35.65,134.9],[35.75,135.25],[35.5,135.4],[35.55,135.8],[35.65,136.05],[36.2,136.1],[36.6,136.6],[37.0,136.7],[37.4,136.75],[37.5,137.3],[37.3,137.25],[37.05,137.05],[36.8,137.05],[36.78,137.4],[36.95,137.6],[37.15,138.2],[37.4,138.6],[37.95,139.1],[38.5,139.5],[39.0,139.85],[39.7,140.05],[39.95,139.7],[40.0,139.95],[40.2,140.0],[40.75,140.0],[41.15,140.3],[41.25,140.35],[41.2,140.65],[40.85,140.75],[40.95,141.15],[41.2,141.15],[41.3,140.85],[41.53,140.9],[41.4,141.45],[40.55,141.5],[39.65,141.97],[39.0,141.75],[38.3,141.55],[38.3,141.05],[37.8,140.95],[36.95,140.9],[36.3,140.6],[35.75,140.85],[35.2,140.4],[34.9,139.85],[35.3,139.85],[35.6,139.95],[35.65,139.8],[35.3,139.65],[35.15,139.65],[35.3,139.4],[35.2,139.1],[34.6,138.85],[35.05,138.8],[34.95,138.4],[34.6,138.2],[34.65,137.6],[34.6,137.05],[34.75,137.3],[35.05,136.85],[34.7,136.55],[34.3,136.9],[33.9,136.2],[33.45,135.8],[33.7,135.35],[34.2,135.15],[34.65,135.4],[34.65,135.0],[34.75,134.4],[34.6,133.95],[34.4,133.4],[34.35,132.45],[33.95,132.2],[34.0,131.6],[33.95,131.0]],
  shikoku: [[34.35,134.05],[34.25,134.6],[33.85,134.75],[33.25,134.2],[33.5,133.55],[33.2,133.2],[32.75,133.0],[32.95,132.55],[33.35,132.05],[33.6,132.5],[33.85,132.75],[34.1,133.0],[33.95,133.5],[34.25,133.7]],
  kyushu: [[33.95,130.95],[33.6,131.2],[33.65,131.7],[33.25,131.7],[32.75,131.95],[31.9,131.45],[31.35,131.3],[31.0,130.7],[31.4,130.8],[31.7,130.75],[31.55,130.55],[31.15,130.6],[31.25,130.25],[31.4,130.2],[32.0,130.2],[32.5,130.6],[32.8,130.6],[33.1,130.3],[32.6,130.2],[32.6,129.75],[32.75,129.85],[33.2,129.6],[33.4,129.55],[33.55,129.9],[33.6,130.4],[33.9,130.7]],
  hokkaido: [[41.4,140.2],[41.8,140.1],[42.6,139.85],[43.3,140.35],[43.2,141.0],[43.4,141.4],[43.95,141.65],[45.4,141.65],[45.5,141.95],[44.9,142.6],[44.35,143.35],[44.0,144.3],[44.35,145.35],[43.65,145.1],[43.35,145.8],[43.0,144.4],[42.3,143.3],[41.95,143.25],[42.5,142.0],[42.6,141.6],[42.3,141.0],[42.55,140.8],[42.5,140.4],[42.1,140.6],[41.8,141.15],[41.75,140.7],[41.45,140.4]],
  sado: [[38.3,138.5],[38.05,138.55],[37.85,138.3],[38.05,138.25]],
  awaji: [[34.6,135.0],[34.25,134.75],[34.3,134.95]],
  oki: [[36.3,133.3],[36.15,133.35],[36.2,133.15]]
};
const lakeBiwa = [[35.5,136.15],[35.3,136.25],[35.1,136.0],[35.0,135.9],[35.2,136.0],[35.4,136.05]];

// Ranges as lines in board coordinates; the peaks are scattered along them. Each sits where the board has a tunnel.
const ranges = [
  { line: [[742, 560], [770, 640], [792, 700]], spread: 22, count: 26 }, // 日本アルプス
  { line: [[925, 590], [950, 640], [968, 690]], spread: 14, count: 12 }, // 越後山脈
  { line: [[990, 345], [1012, 420], [1020, 500]], spread: 14, count: 16 }, // 奥羽山脈
  { line: [[285, 512], [370, 528], [440, 545]], spread: 14, count: 16 }, // 中国山地
  { line: [[395, 792], [455, 798]], spread: 10, count: 8 }, // 四国山地
  { line: [[168, 660], [186, 720], [176, 780]], spread: 12, count: 12 }, // 九州山地
  { line: [[1040, 92], [1088, 128]], spread: 10, count: 8 } // 日高山脈
];

// The sheet's place names are in English; only the title and the station names are Japanese.
// tone: sea = wide, slanted; strait = small water name; land = island name; range = mountains
export const names = [
  { text: "Sea of Japan", x: 395, y: 318, size: 30, rotate: -12, tone: "sea", spacing: 9 },
  { text: "Pacific Ocean", x: 975, y: 874, size: 20, rotate: 0, tone: "sea", spacing: 5 },
  { text: "Sea of Okhotsk", x: 1088, y: 22, size: 11, rotate: 0, tone: "strait", spacing: 1 },
  { text: "Inland Sea", x: 388, y: 690, size: 12, rotate: -8, tone: "strait", spacing: 1 },
  { text: "Tsugaru Strait", x: 850, y: 276, size: 11, rotate: -30, tone: "strait", spacing: 0.5 },
  { text: "Kanmon Strait", x: 108, y: 510, size: 10, rotate: -32, tone: "strait", spacing: 0.5 },
  { text: "East China Sea", x: 20, y: 512, size: 11, rotate: 0, tone: "strait", spacing: 0.5 },
  { text: "Hokkaido", x: 1082, y: 92, size: 15, rotate: 0, tone: "land", spacing: 3 },
  { text: "Honshu", x: 950, y: 548, size: 15, rotate: 0, tone: "land", spacing: 4 },
  { text: "Shikoku", x: 386, y: 772, size: 13, rotate: 0, tone: "land", spacing: 2 },
  { text: "Kyushu", x: 140, y: 632, size: 12, rotate: 0, tone: "land", spacing: 2 },
  { text: "Sado", x: 836, y: 468, size: 10, rotate: 0, tone: "range", spacing: 0.5 },
  { text: "Japanese Alps", x: 812, y: 688, size: 10, rotate: 0, tone: "range", spacing: 0.5 },
  { text: "Ōu Mountains", x: 996, y: 448, size: 10, rotate: 78, tone: "range", spacing: 0.5 },
  { text: "Chūgoku Mountains", x: 290, y: 534, size: 10, rotate: -4, tone: "range", spacing: 0.3 },
  { text: "Lake Biwa", x: 648, y: 612, size: 9, rotate: 0, tone: "strait", spacing: 0 },
  { text: "Mt. Fuji", x: 984, y: 768, size: 10, rotate: 0, tone: "range", spacing: 0.3 },
  { text: "Okinawa", x: 14, y: 870, size: 11, rotate: 0, tone: "land", spacing: 0.5 }
];

function pointOnLine(line, t) {
  const lengths = line.slice(1).map((point, index) => Math.hypot(point[0] - line[index][0], point[1] - line[index][1]));
  let remaining = t * lengths.reduce((sum, value) => sum + value, 0);
  for (let i = 0; i < lengths.length; i += 1) {
    if (remaining <= lengths[i]) {
      const ratio = remaining / lengths[i];
      return [line[i][0] + (line[i + 1][0] - line[i][0]) * ratio, line[i][1] + (line[i + 1][1] - line[i][1]) * ratio];
    }
    remaining -= lengths[i];
  }
  return line.at(-1);
}

function peak(x, y, size) {
  const lean = (random() - 0.5) * size * 0.5;
  const left = `${(x - size).toFixed(1)},${(y + size * 0.62).toFixed(1)}`;
  const top = `${(x + lean).toFixed(1)},${(y - size * 0.62).toFixed(1)}`;
  const right = `${(x + size).toFixed(1)},${(y + size * 0.62).toFixed(1)}`;
  const shade = `${(x + lean * 0.4 + size * 0.18).toFixed(1)},${(y + size * 0.62).toFixed(1)}`;
  return `<path d="M${left} L${top} L${right} Z" fill="#e8dcb8"/><path d="M${top} L${right} L${shade} Z" fill="#b3a57c" opacity="0.5"/><path d="M${left} L${top} L${right}" fill="none" stroke="#8a7650" stroke-width="0.9" stroke-linejoin="round" opacity="0.6"/>`;
}

function peaks() {
  const all = [];
  for (const range of ranges) {
    for (let i = 0; i < range.count; i += 1) {
      const [x, y] = pointOnLine(range.line, random());
      const offset = (random() + random() - 1) * range.spread;
      all.push({ x: x + offset, y: y + offset * 0.6, size: 5 + random() * 6 });
    }
  }
  // Drawn back to front, so nearer peaks overlap the ones behind them.
  return all.sort((a, b) => a.y - b.y).map(({ x, y, size }) => peak(x, y, size)).join("") + peak(968, 760, 10);
}

/** Short strokes on the sea, the way an engraved chart fills open water. */
function waves() {
  let d = "";
  for (let i = 0; i < 150; i += 1) {
    const x = 20 + random() * 1160;
    const y = 20 + random() * 860;
    const width = 10 + random() * 16;
    d += `M${x.toFixed(0)},${y.toFixed(0)} q${(width / 4).toFixed(1)},-3 ${(width / 2).toFixed(1)},0 t${(width / 2).toFixed(1)},0 `;
  }
  return `<path d="${d}" fill="none" stroke="#5f8088" stroke-width="0.8" opacity="0.3"/>`;
}

const tones = {
  sea: { fill: "#3f6670", opacity: 0.55, style: "italic" },
  strait: { fill: "#3f6670", opacity: 0.7, style: "italic" },
  land: { fill: "#6b5636", opacity: 0.42, style: "normal" },
  range: { fill: "#6b5636", opacity: 0.6, style: "normal" }
};

function nameMarks() {
  return names
    .map((name) => {
      const tone = tones[name.tone];
      const halo = name.tone === "sea" || name.tone === "strait" ? "#c3d6d4" : "#efe3c2";
      return `<text x="${name.x}" y="${name.y}" font-family="Georgia,'Times New Roman',serif" font-size="${name.size}" letter-spacing="${name.spacing}" fill="${tone.fill}" opacity="${tone.opacity}" font-style="${tone.style}" stroke="${halo}" stroke-width="3" stroke-linejoin="round" paint-order="stroke" transform="rotate(${name.rotate} ${name.x} ${name.y})">${name.text}</text>`;
    })
    .join("");
}

/** North is not up on this sheet: the islands are turned so their length runs along it. */
function compass() {
  return `<g transform="translate(560 120) rotate(20)" opacity="0.55" stroke="#4d5f5c" fill="none" stroke-width="1.1">
    <circle r="30"/><circle r="24" stroke-dasharray="1.5 4"/>
    <path d="M0,-40 L6,-6 L0,0 L-6,-6 Z" fill="#4d5f5c"/><path d="M0,40 L6,6 L0,0 L-6,6 Z"/><path d="M-40,0 L-6,-6 L0,0 L-6,6 Z"/><path d="M40,0 L6,-6 L0,0 L6,6 Z"/>
    <text x="0" y="-46" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#4d5f5c" stroke="none">N</text></g>`;
}

/** Okinawa is some 650 km beyond Kagoshima, so it sits in a box of its own, not to scale. */
function okinawaInset() {
  const island = [[30, 818], [40, 806], [52, 800], [60, 788], [70, 776], [76, 780], [66, 794], [58, 806], [48, 816], [38, 826]];
  return `<g>
    <rect x="10" y="752" width="84" height="100" rx="5" fill="#cbdcd8" stroke="#5f7f80" stroke-width="1.2" stroke-dasharray="6 4" opacity="0.9"/>
    <path d="${smoothPath(island, true)}" fill="#efe3c2" stroke="#8a6a3c" stroke-width="1.3"/>
  </g>`;
}

export function basemapSvg() {
  const land = Object.values(islands).map((ring) => smoothPath(coastline(ring), true));
  const landPath = land.join(" ");
  const font = existsSync(fontPath) ? `<style>@font-face { font-family: "Klee One"; src: url("data:font/woff2;base64,${readFileSync(fontPath).toString("base64")}") format("woff2"); }</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH * SCALE}" height="${HEIGHT * SCALE}" font-family="'Klee One','Hiragino Mincho ProN','Yu Mincho',serif">
  <defs>
    ${font}
    <filter id="paper" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="4" seed="7" result="cloud"/>
      <feColorMatrix in="cloud" type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.32  0 0 0 0 0.28  0.9 0.2 0 0 -0.44" result="stain"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="grain"/>
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0.1 0" result="speck"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="stain"/><feMergeNode in="speck"/></feMerge>
    </filter>
    <filter id="hand" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="11" result="wobble"/>
      <feDisplacementMap in="SourceGraphic" in2="wobble" scale="4"/>
    </filter>
    <filter id="soft"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="softer"><feGaussianBlur stdDeviation="14"/></filter>
    <clipPath id="inside"><path d="${landPath}"/></clipPath>
    <radialGradient id="edge" cx="50%" cy="50%" r="75%"><stop offset="62%" stop-color="#2f4a4c" stop-opacity="0"/><stop offset="100%" stop-color="#2f4a4c" stop-opacity="0.22"/></radialGradient>
  </defs>
  <g filter="url(#paper)">
    <rect width="${WIDTH}" height="${HEIGHT}" fill="#bcd0cc"/>
    ${waves()}
    <g filter="url(#hand)">
      <path d="${landPath}" fill="none" stroke="#e4efe8" stroke-width="20" opacity="0.5" filter="url(#softer)"/>
      <path d="${landPath}" fill="none" stroke="#7f9d9c" stroke-width="7" opacity="0.5"/>
      <path d="${landPath}" fill="#efe3c2"/>
      <g clip-path="url(#inside)">
        <path d="${landPath}" fill="none" stroke="#c9a66a" stroke-width="22" opacity="0.32" filter="url(#soft)"/>
      </g>
      <path d="${smoothPath(coastline(lakeBiwa), true)}" fill="#a9c2bf" stroke="#5f7f80" stroke-width="1"/>
      ${peaks()}
      <path d="${landPath}" fill="none" stroke="#8a6a3c" stroke-width="1.6" opacity="0.8"/>
    </g>
    ${okinawaInset()}
    ${nameMarks()}
    ${compass()}
    <g opacity="0.78" fill="#33484a">
      <text x="62" y="80" font-size="40" letter-spacing="8">日本</text>
      <text x="170" y="80" font-size="34" letter-spacing="2">1988</text>
      <text x="64" y="120" font-size="19" letter-spacing="9" opacity="0.9">一本列島</text>
      <path d="M62,94 H290" stroke="#33484a" stroke-width="1.2"/><path d="M62,98 H290" stroke="#33484a" stroke-width="0.5"/>
    </g>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#edge)"/>
    <rect x="9" y="9" width="${WIDTH - 18}" height="${HEIGHT - 18}" fill="none" stroke="#4d5f5c" stroke-width="1.4" opacity="0.5"/>
  </g>
</svg>`;
}

/** The routes, stations and name boxes of the map, drawn over the sheet for a look by eye. */
async function boardOverlay() {
  const data = await import(path.join(rootDir, "packages/game-data/dist/index.js"));
  const map = data.getHudsonHustleMapByConfigId("japan");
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
    overlay += `<text x="${(box.left + box.right) / 2}" y="${box.top + 16}" text-anchor="middle" font-size="17" font-weight="700">${city.label ?? city.name}</text>`;
  }
  return overlay;
}

async function main() {
  const previewIndex = process.argv.indexOf("--preview");
  let svg = basemapSvg();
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
  const pngPath = path.join(mkdtempSync(path.join(os.tmpdir(), "japan-basemap-")), "sheet.png");
  writeFileSync(pngPath, png);
  execFileSync("cwebp", ["-quiet", "-q", "78", "-m", "6", pngPath, "-o", outPath]);
  console.log(`wrote ${path.relative(rootDir, outPath)} (${Math.round(readFileSync(outPath).length / 1024)} KB)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
