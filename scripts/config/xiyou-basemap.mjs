// Draws the Journey to the West basemap: the novel's world as a sheet of paper with ink-line hills, the
// way a Ming woodblock page or a hand-drawn route map looks, under the routes and stations.
//   pnpm --filter @hudson-hustle/game-data build
//   node scripts/config/xiyou-basemap.mjs                   writes apps/web/public/basemaps/xiyou-v1.webp
//   node scripts/config/xiyou-basemap.mjs --preview out.png also draws the routes on top, to check by eye
// Nothing here is real geography. The land is one continent running from the West (left) to the shore
// of the Eastern Ocean (right); Heaven is a bank of cloud along the top, the Southern Sea lies along
// the bottom. Hills, rivers and names are placed next to the stations as xiyou-map-source.mjs has them.
// The drawing is an SVG rendered by the Chromium that Playwright installs; `cwebp` writes the file.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outPath = path.join(rootDir, "apps/web/public/basemaps/xiyou-v1.webp");
/** The names on the sheet are set in LXGW WenKai, from the subset the app serves (see xiyou-font-subset.mjs). */
const fontPath = path.join(rootDir, "apps/web/public/fonts/lxgw-wenkai-xiyou-medium.woff2");
const WIDTH = 1200;
const HEIGHT = 900;
const SCALE = 4 / 3; // rendered at 1600 x 1200

/** The same numbers every run, so the sheet does not change unless this file does. */
function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}
const random = seededRandom(1592);

/** A smooth line through points, as an SVG path. */
function smoothPath(points, closed = false) {
  const p = closed ? [points.at(-1), ...points, points[0], points[1]] : [points[0], ...points, points.at(-1)];
  let d = `M${p[1][0]},${p[1][1]}`;
  for (let i = 1; i < p.length - 2; i += 1) {
    const [x0, y0] = p[i - 1];
    const [x1, y1] = p[i];
    const [x2, y2] = p[i + 1];
    const [x3, y3] = p[i + 2];
    d += ` C${(x1 + (x2 - x0) / 6).toFixed(1)},${(y1 + (y2 - y0) / 6).toFixed(1)} ${(x2 - (x3 - x1) / 6).toFixed(1)},${(y2 - (y3 - y1) / 6).toFixed(1)} ${x2},${y2}`;
  }
  return closed ? `${d} Z` : d;
}

// The continent, clockwise from its north-west corner; the east and south sides are coast.
const continent = [
  [-40, -40], [1000, -40], [1012, 60], [1004, 150], [1040, 226], [1072, 320], [1084, 420], [1078, 520], [1098, 610],
  [1112, 690], [1092, 752], [1020, 772], [930, 752], [840, 770], [750, 756], [650, 764], [560, 748], [460, 766],
  [360, 752], [260, 770], [160, 758], [70, 772], [-40, 764]
];
const islands = [
  { name: "huaguoshan", at: [1136, 292], rx: 50, ry: 44 },
  { name: "penglai", at: [1092, 112], rx: 40, ry: 28 },
  { name: "putuoshan", at: [652, 836], rx: 50, ry: 30 }
];

const rivers = [
  { name: "liusha", width: 13, line: [[990, 520], [968, 560], [962, 610], [975, 660], [960, 710], [972, 762]] },
  { name: "tongtian", width: 15, line: [[452, 200], [470, 290], [455, 380], [468, 470], [450, 560], [472, 650], [458, 760]] },
  { name: "heishui", width: 7, line: [[600, 520], [590, 580], [602, 640], [594, 700], [604, 758]] },
  { name: "zimu", width: 5, line: [[452, 380], [500, 392], [548, 380], [590, 392]] },
  { name: "yingchou", width: 5, line: [[962, 330], [940, 372], [952, 410], [938, 440]] }
];

// Hills: a line of peaks is scattered around each, `spread` units to either side. `tint` colours a range.
const ranges = [
  { spread: 20, count: 30, line: [[880, 262], [915, 250], [950, 268]] }, // 五行山
  { spread: 22, count: 34, line: [[838, 400], [850, 440], [836, 500], [846, 550]] }, // 黄风岭、福陵山
  { spread: 18, count: 26, line: [[730, 540], [742, 500], [728, 440]] }, // 白虎岭
  { spread: 22, count: 34, line: [[700, 250], [660, 240], [610, 262]] }, // 平顶山
  { spread: 22, count: 34, line: [[700, 560], [712, 640], [700, 700]] }, // 号山
  { spread: 20, count: 26, line: [[575, 250], [560, 290], [578, 420]] }, // 金兜山、毒敌山
  { spread: 26, count: 46, line: [[340, 246], [392, 236], [440, 262]], tint: "#c98a62" }, // 火焰山
  { spread: 20, count: 30, line: [[330, 520], [322, 570], [336, 660]] }, // 麒麟山、荆棘岭
  { spread: 24, count: 44, line: [[212, 580], [224, 640], [206, 700], [236, 730]] }, // 狮驼岭
  { spread: 22, count: 36, line: [[210, 300], [226, 270], [300, 268], [318, 300]] }, // 陷空山
  { spread: 26, count: 46, line: [[30, 470], [44, 420], [84, 470], [110, 520], [100, 600], [40, 620]] }, // 灵山
  { spread: 26, count: 50, line: [[60, 110], [100, 90], [150, 100], [190, 130], [170, 200], [80, 200]] }, // 灵台方寸山
  { spread: 14, count: 20, line: [[1110, 270], [1136, 262], [1162, 280]] }, // 花果山
  { spread: 8, count: 8, line: [[1078, 104], [1106, 100]] }, // 蓬莱
  { spread: 8, count: 9, line: [[632, 828], [670, 826]] }, // 普陀山
  { spread: 20, count: 24, line: [[150, 500], [170, 560], [150, 640]] } // 天竺诸山
];

// Names written on the sheet. Kept clear of routes and station names; `--preview` shows any that are not.
export const sheetTitle = "西游记";
export const sheetSubtitle = "十万八千里";
export const names = [
  { text: "西 牛 贺 洲", x: 40, y: 742, size: 24, rotate: 0, tone: "continent" },
  { text: "南 赡 部 洲", x: 996, y: 528, size: 20, rotate: 90, tone: "continent" },
  { text: "东 胜 神 洲", x: 1180, y: 132, size: 18, rotate: 90, tone: "continent" },
  { text: "北 俱 芦 洲", x: 262, y: 34, size: 20, rotate: 0, tone: "continent" },
  { text: "东 洋 大 海", x: 1182, y: 548, size: 18, rotate: 90, tone: "water" },
  { text: "南 海", x: 400, y: 842, size: 20, rotate: 0, tone: "water" },
  { text: "三 十 三 天", x: 860, y: 34, size: 18, rotate: 0, tone: "heaven" },
  { text: "幽冥界", x: 1010, y: 740, size: 14, rotate: 0, tone: "land" },
  { text: "大 唐", x: 1000, y: 392, size: 18, rotate: 0, tone: "land" },
  { text: "两界山", x: 962, y: 258, size: 13, rotate: 0, tone: "sight" },
  { text: "鹰愁涧", x: 968, y: 362, size: 13, rotate: 0, tone: "sight" },
  { text: "黄风岭", x: 826, y: 566, size: 13, rotate: 0, tone: "sight" },
  { text: "号山", x: 716, y: 706, size: 13, rotate: 0, tone: "sight" },
  { text: "黑水河", x: 566, y: 716, size: 13, rotate: 0, tone: "sight" },
  { text: "子母河", x: 562, y: 410, size: 13, rotate: 0, tone: "sight" },
  { text: "金兜山", x: 588, y: 236, size: 13, rotate: 0, tone: "sight" },
  { text: "荆棘岭", x: 310, y: 700, size: 13, rotate: 0, tone: "sight" },
  { text: "盘丝洞", x: 316, y: 584, size: 13, rotate: 0, tone: "sight" },
  { text: "陷空山", x: 292, y: 384, size: 13, rotate: 0, tone: "sight" },
  { text: "凌云渡", x: 108, y: 622, size: 13, rotate: 0, tone: "sight" },
  { text: "落伽山", x: 556, y: 852, size: 13, rotate: 0, tone: "sight" },
  { text: "南天门", x: 512, y: 96, size: 13, rotate: 0, tone: "sight" },
  { text: "兜率宫", x: 652, y: 58, size: 13, rotate: 0, tone: "sight" }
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

/** Hills in ink outline, each with a few strokes down its shaded side. */
function peaks() {
  const all = [];
  for (const range of ranges) {
    for (let i = 0; i < range.count; i += 1) {
      const [x, y] = pointOnLine(range.line, random());
      const offset = (random() + random() - 1) * range.spread;
      all.push({ x: x + offset * 0.8, y: y + offset, size: 7 + random() * 8, tint: range.tint });
    }
  }
  return all
    .sort((a, b) => a.y - b.y)
    .map(({ x, y, size, tint }) => {
      const lean = (random() - 0.5) * size * 0.6;
      const left = `${(x - size).toFixed(1)},${(y + size * 0.6).toFixed(1)}`;
      const top = `${(x + lean).toFixed(1)},${(y - size * 0.8).toFixed(1)}`;
      const right = `${(x + size).toFixed(1)},${(y + size * 0.6).toFixed(1)}`;
      const shoulder = `${(x + lean * 0.5 + size * 0.42).toFixed(1)},${(y - size * 0.1).toFixed(1)}`;
      const fold = `${(x + lean * 0.4 + size * 0.2).toFixed(1)},${(y + size * 0.6).toFixed(1)}`;
      return `<path d="M${left} L${top} L${right} Z" fill="${tint ?? "#eadbb0"}"/><path d="M${top} L${shoulder} L${fold}" fill="none" stroke="#5c4a30" stroke-width="0.7" opacity="0.5"/><path d="M${left} L${top} L${right}" fill="none" stroke="#4d3d27" stroke-width="1" stroke-linejoin="round" opacity="0.72"/>`;
    })
    .join("");
}

/** Rows of short wave strokes over the water. */
function waves() {
  let d = "";
  for (let i = 0; i < 520; i += 1) {
    const x = random() * WIDTH;
    const y = random() * HEIGHT;
    const w = 9 + random() * 8;
    d += `M${x.toFixed(0)},${y.toFixed(0)} q${(w / 4).toFixed(1)},-4 ${(w / 2).toFixed(1)},0 q${(w / 4).toFixed(1)},4 ${(w / 2).toFixed(1)},0 `;
  }
  return `<path d="${d}" fill="none" stroke="#56757a" stroke-width="0.8" opacity="0.42"/>`;
}

/** One cloud: a flat-bottomed heap of lobes with an ink outline and a curl inside. */
function cloud(x, y, w) {
  const h = w * 0.36;
  const d = `M${x - w / 2},${y} q${-w * 0.08},${-h * 0.5} ${w * 0.1},${-h * 0.55} q${w * 0.04},${-h * 0.6} ${w * 0.24},${-h * 0.42} q${w * 0.12},${-h * 0.5} ${w * 0.3},${-h * 0.1} q${w * 0.2},${-h * 0.2} ${w * 0.24},${h * 0.42} q${w * 0.16},${h * 0.1} ${w * 0.1},${h * 0.65} Z`;
  const curl = `M${x - w * 0.18},${y - h * 0.3} q${w * 0.1},${-h * 0.5} ${w * 0.22},${-h * 0.1} q${w * 0.04},${h * 0.3} ${-w * 0.08},${h * 0.2}`;
  return `<path d="${d}" fill="#f6efd9" opacity="0.92"/><path d="${d}" fill="none" stroke="#5c4a30" stroke-width="1" opacity="0.6"/><path d="${curl}" fill="none" stroke="#5c4a30" stroke-width="0.8" opacity="0.45"/>`;
}

/** Heaven: a bank of cloud along the top of the sheet, thickest around the Heavenly Palace. */
function heaven() {
  let out = `<path d="M240,-10 H990 V96 Q900,150 800,132 Q700,176 600,160 Q500,178 420,140 Q330,150 240,100 Z" fill="#f3ead0" opacity="0.6" filter="url(#soft)"/>`;
  for (let i = 0; i < 46; i += 1) {
    const x = 270 + random() * 700;
    const near = 1 - Math.min(1, Math.abs(x - 600) / 420);
    const y = 30 + random() * (70 + near * 60);
    out += cloud(x, y, 44 + random() * 46);
  }
  return out;
}

const tones = {
  water: { fill: "#3f646b", opacity: 0.75, style: "italic" },
  land: { fill: "#5f4a2c", opacity: 0.6, style: "normal" },
  continent: { fill: "#6d5836", opacity: 0.4, style: "normal" },
  heaven: { fill: "#6d5836", opacity: 0.55, style: "normal" },
  sight: { fill: "#6b4a2c", opacity: 0.72, style: "normal" }
};

function nameMarks() {
  return names
    .map((name) => {
      const tone = tones[name.tone];
      const dot = name.tone === "sight" ? `<circle cx="${name.x - 8}" cy="${name.y - name.size * 0.36}" r="2.4" fill="none" stroke="${tone.fill}" stroke-width="1.1" opacity="${tone.opacity}"/>` : "";
      return `${dot}<text x="${name.x}" y="${name.y}" font-size="${name.size}" fill="${tone.fill}" opacity="${tone.opacity}" font-style="${tone.style}" stroke="#efe2bc" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke" transform="rotate(${name.rotate} ${name.x} ${name.y})">${name.text}</text>`;
    })
    .join("");
}

export function basemapSvg() {
  const land = smoothPath(continent, true);
  const isles = islands.map((island) => `<ellipse cx="${island.at[0]}" cy="${island.at[1]}" rx="${island.rx}" ry="${island.ry}"/>`).join("");
  const riverMarks = rivers
    .map((river) => {
      const d = smoothPath(river.line);
      return `<path d="${d}" fill="none" stroke="#56757a" stroke-width="${river.width + 2.5}" stroke-linecap="round" opacity="0.7"/><path d="${d}" fill="none" stroke="#a9c3bd" stroke-width="${river.width}" stroke-linecap="round"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH * SCALE}" height="${HEIGHT * SCALE}" font-family="'LXGW WenKai','Kaiti SC','STKaiti','KaiTi','Songti SC',serif">
  <defs>
    <style>@font-face { font-family: "LXGW WenKai"; src: url("data:font/woff2;base64,${readFileSync(fontPath).toString("base64")}") format("woff2"); }</style>
    <filter id="paper" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="4" seed="9" result="cloud"/>
      <feColorMatrix in="cloud" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.36  0 0 0 0 0.2  0.9 0.2 0 0 -0.44" result="stain"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5" result="grain"/>
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0.11 0" result="speck"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="stain"/><feMergeNode in="speck"/></feMerge>
    </filter>
    <filter id="hand" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="13" result="wobble"/>
      <feDisplacementMap in="SourceGraphic" in2="wobble" scale="5"/>
    </filter>
    <filter id="soft"><feGaussianBlur stdDeviation="9"/></filter>
    <clipPath id="sea"><path clip-rule="evenodd" d="M-60,-60 H${WIDTH + 60} V${HEIGHT + 60} H-60 Z ${land}"/></clipPath>
    <radialGradient id="edge" cx="50%" cy="50%" r="75%"><stop offset="62%" stop-color="#5a4424" stop-opacity="0"/><stop offset="100%" stop-color="#5a4424" stop-opacity="0.2"/></radialGradient>
    <radialGradient id="shade" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#3d3226" stop-opacity="0.5"/><stop offset="100%" stop-color="#3d3226" stop-opacity="0"/></radialGradient>
  </defs>
  <g filter="url(#paper)">
    <rect width="${WIDTH}" height="${HEIGHT}" fill="#b9cdc2"/>
    <g clip-path="url(#sea)">${waves()}</g>
    <g filter="url(#hand)">
      <path d="${land}" fill="#6f8f8c" opacity="0.5" filter="url(#soft)"/>
      <path d="${land}" fill="#eddfb6"/>
      <path d="${land}" fill="none" stroke="#5c4a30" stroke-width="1.6" opacity="0.7"/>
      <g fill="#eddfb6" stroke="#5c4a30" stroke-width="1.4">${isles}</g>
      <ellipse cx="1050" cy="704" rx="70" ry="52" fill="url(#shade)"/>
      ${riverMarks}
      ${peaks()}
    </g>
    ${heaven()}
    ${nameMarks()}
    <g opacity="0.75" fill="#4d3a20">
      <text x="40" y="852" font-size="34" letter-spacing="6">${sheetTitle}</text>
      <text x="40" y="878" font-size="16" letter-spacing="5" opacity="0.85">${sheetSubtitle}</text>
    </g>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#edge)"/>
    <rect x="9" y="9" width="${WIDTH - 18}" height="${HEIGHT - 18}" fill="none" stroke="#7a6038" stroke-width="1.4" opacity="0.5"/>
  </g>
</svg>`;
}

/** The routes, stations and name boxes of the map, drawn over the sheet for a look by eye. */
async function boardOverlay() {
  const data = await import(path.join(rootDir, "packages/game-data/dist/index.js"));
  const map = data.getHudsonHustleMapByConfigId("xiyou");
  let overlay = "";
  for (const route of map.routes) {
    const stroke = route.type === "ferry" ? "#3d6f8f" : route.type === "tunnel" ? "#8f3d3d" : "#3a2f22";
    for (const space of data.routeSpaces(route, map)) {
      overlay += `<polyline points="${space.points.map((point) => `${point.x},${point.y}`).join(" ")}" fill="none" stroke="${stroke}" stroke-width="13" stroke-linecap="round" opacity="0.8"/>`;
    }
  }
  for (const city of map.cities) {
    const box = data.labelBox(city);
    overlay += `<circle cx="${city.x}" cy="${city.y}" r="12" fill="#f8f5ef" stroke="#453221" stroke-width="3"/>`;
    overlay += `<rect x="${box.left}" y="${box.top}" width="${box.right - box.left}" height="${box.bottom - box.top}" fill="#fff8ec" opacity="0.8"/>`;
    overlay += `<text x="${(box.left + box.right) / 2}" y="${box.bottom - 5}" text-anchor="middle" font-size="17" font-weight="700" font-family="'Songti SC',serif">${city.label ?? city.name}</text>`;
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
  const pngPath = path.join(mkdtempSync(path.join(os.tmpdir(), "xiyou-basemap-")), "sheet.png");
  writeFileSync(pngPath, png);
  execFileSync("cwebp", ["-quiet", "-q", "78", "-m", "6", pngPath, "-o", outPath]);
  console.log(`wrote ${path.relative(rootDir, outPath)} (${Math.round(readFileSync(outPath).length / 1024)} KB)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
