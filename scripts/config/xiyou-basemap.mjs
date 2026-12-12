// Draws the Journey to the West basemap: the novel's world as a sheet of paper with ink-line hills, the
// way a Ming woodblock page or a hand-drawn route map looks, under the routes and stations.
//   pnpm --filter @hudson-hustle/game-data build
//   node scripts/config/xiyou-basemap.mjs                   writes apps/web/public/basemaps/xiyou-v1.webp
//   node scripts/config/xiyou-basemap.mjs --preview out.png also draws the routes on top, to check by eye
// Nothing here is real geography. It follows what the novel says of its world and no more: four
// continents (ch. 1), of which the story happens on three. Xiniuhezhou is the west and middle of the
// sheet; Nanzhanbuzhou, which in the novel is only the Tang, is the east end, with the gulf of the Western
// Ocean and the Two Realms Mountain between them; Dongshengshenzhou is the far shore of the Eastern Ocean,
// with Huaguoshan an island off it; Beijuluzhou, where nothing happens, is a strip beyond the Northern
// Sea. Heaven is a bank of cloud along the top and the Southern Sea lies along the bottom. Hills, rivers and names are placed next to the stations as xiyou-map-source.mjs has them.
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
  { name: "huaguoshan", at: [1134, 292], rx: 42, ry: 42 },
  { name: "penglai", at: [1092, 112], rx: 40, ry: 28 },
  { name: "fangzhang", at: [1162, 144], rx: 13, ry: 9 },
  { name: "yingzhou", at: [1156, 190], rx: 12, ry: 8 },
  { name: "putuoshan", at: [652, 836], rx: 50, ry: 30 }
];
// 傲来国: the mainland of the eastern continent, across the water east of Huaguoshan (ch. 3).
const eastShore = [[1240, 196], [1180, 206], [1186, 260], [1192, 320], [1176, 372], [1172, 440], [1178, 500], [1240, 508]];
// Water drawn over the continent. The Western Ocean lies between Nanzhanbuzhou and Xiniuhezhou (ch. 1),
// yet the pilgrims walk from one to the other, so it is a gulf that stops short of the Two Realms Mountain.
// The Northern Sea cuts off a strip of land along the top for Beijuluzhou, of which the novel says nothing.
const gulfs = [
  [[942, 800], [940, 720], [952, 660], [962, 640], [984, 630], [1004, 646], [1000, 700], [1010, 740], [1004, 800]],
  [[-40, 42], [120, 39], [290, 45], [420, 40], [462, 53], [420, 66], [290, 72], [120, 66], [-40, 69]]
];

const rivers = [
  { name: "liusha", width: 12, line: [[878, 520], [866, 566], [872, 600], [880, 650], [870, 706], [880, 764]] },
  { name: "tongtian", width: 15, line: [[452, 200], [470, 290], [455, 380], [468, 470], [450, 560], [472, 650], [458, 760]] },
  { name: "heishui", width: 7, line: [[600, 520], [590, 580], [602, 640], [594, 700], [604, 758]] },
  { name: "zimu", width: 5, line: [[452, 380], [500, 392], [548, 380], [590, 392]] },
  { name: "yingchou", width: 5, line: [[962, 330], [940, 372], [952, 410], [938, 440]] }
];

// Hills: a line of peaks is scattered around each, `spread` units to either side. `hue` picks the
// mineral colour the range is washed in: "green" and "blue" are the malachite and azurite of a
// blue-and-green landscape, "ochre" is bare rock, "ash" is the grey of a demon's mountain.
const ranges = [
  { spread: 13, count: 30, hue: "blue", line: [[958, 300], [972, 350], [976, 420], [970, 500], [980, 560], [976, 610]] }, // 两界山：大唐的西界
  { spread: 20, count: 30, hue: "green", line: [[842, 470], [850, 510], [836, 550]] }, // 黄风岭
  { spread: 16, count: 20, hue: "ash", line: [[730, 548], [742, 520], [726, 450]] }, // 白虎岭
  { spread: 18, count: 22, hue: "green", line: [[616, 262], [596, 250], [580, 268]] }, // 金兜山
  { spread: 20, count: 30, hue: "ochre", line: [[700, 570], [716, 610], [700, 700]] }, // 号山
  { spread: 18, count: 20, hue: "blue", line: [[575, 300], [560, 340], [578, 420]] }, // 毒敌山
  { spread: 20, count: 30, hue: "green", line: [[330, 520], [322, 570], [336, 640]] }, // 麒麟山、荆棘岭
  { spread: 22, count: 40, hue: "ash", line: [[206, 590], [224, 650], [206, 700], [236, 730]] }, // 狮驼岭
  { spread: 20, count: 30, hue: "blue", line: [[206, 296], [226, 268], [300, 262]] }, // 陷空山
  { spread: 24, count: 40, hue: "green", line: [[30, 440], [44, 410], [100, 500], [110, 560], [100, 610], [40, 640]] }, // 灵山
  { spread: 26, count: 50, hue: "blue", line: [[60, 110], [100, 90], [150, 100], [200, 150], [170, 200], [80, 200]] }, // 灵台方寸山
  { spread: 12, count: 10, hue: "green", line: [[1108, 300], [1118, 318]] }, // 花果山
  { spread: 20, count: 24, hue: "green", line: [[150, 500], [170, 560], [150, 640]] }, // 天竺诸山
  { spread: 14, count: 26, hue: "ash", line: [[40, 20], [140, 16], [250, 22], [380, 14]] }, // 北俱芦洲
  { spread: 16, count: 22, hue: "green", line: [[660, 716], [760, 724], [850, 720]] }, // 南海岸
  { spread: 16, count: 20, hue: "ochre", line: [[420, 700], [500, 716], [540, 708]] }
];
const hues = {
  green: ["#8fb08a", "#a4bd8c", "#7ea58e"],
  blue: ["#7da3a8", "#6f97a6", "#8db0ad"],
  ochre: ["#d9bf85", "#cfae78", "#e0c995"],
  ash: ["#a9a595", "#9b978a", "#b7b2a0"]
};

// Names written on the sheet. Kept clear of routes and station names; `--preview` shows any that are not.
export const sheetTitle = "西游记";
export const sheetSubtitle = "十万八千里";
/** The two characters cut in the seal beside the title. */
export const sealText = "西天";
export const names = [
  // The four continents, each with what the Buddha says of its people in chapter 8.
  { text: "西牛贺洲", x: 34, y: 742, size: 28, rotate: 0, tone: "title" },
  { text: "不贪不杀 · 养气潜灵", x: 36, y: 764, size: 13, rotate: 0, tone: "verdict" },
  { text: "南赡部洲", x: 905, y: 148, size: 20, rotate: 0, tone: "title" },
  { text: "贪淫乐祸 · 多杀多争", x: 905, y: 166, size: 11, rotate: 0, tone: "verdict" },
  { text: "东胜神洲", x: 1080, y: 42, size: 20, rotate: 0, tone: "title" },
  { text: "敬天礼地 · 心爽气平", x: 1080, y: 59, size: 11, rotate: 0, tone: "verdict" },
  { text: "北俱芦洲", x: 60, y: 38, size: 20, rotate: 0, tone: "title" },
  { text: "虽好杀生 · 只因糊口", x: 152, y: 37, size: 12, rotate: 0, tone: "verdict" },
  // The four seas
  { text: "东 洋 大 海", x: 1168, y: 610, size: 16, rotate: 90, tone: "water" },
  { text: "南 海", x: 400, y: 842, size: 20, rotate: 0, tone: "water" },
  { text: "西洋大海", x: 968, y: 668, size: 13, rotate: 90, tone: "water" },
  { text: "北 海", x: 286, y: 62, size: 13, rotate: 0, tone: "water" },
  // Heaven: the Tushita Palace is above the thirty-three heavens (ch. 5)
  { text: "兜率宫", x: 712, y: 32, size: 13, rotate: 0, tone: "sight" },
  { text: "三 十 三 天", x: 860, y: 38, size: 18, rotate: 0, tone: "heaven" },
  { text: "灵霄殿", x: 520, y: 58, size: 13, rotate: 0, tone: "sight" },
  { text: "蟠桃园", x: 742, y: 70, size: 13, rotate: 0, tone: "sight" },
  { text: "南天门", x: 512, y: 100, size: 13, rotate: 0, tone: "sight" },
  { text: "东天门", x: 948, y: 74, size: 13, rotate: 0, tone: "sight" },
  { text: "西天门", x: 430, y: 122, size: 13, rotate: 0, tone: "sight" },
  // The Eastern Ocean and its islands
  { text: "傲来国", x: 1178, y: 396, size: 13, rotate: 90, tone: "land" },
  { text: "方丈", x: 1146, y: 128, size: 12, rotate: 0, tone: "land" },
  { text: "瀛洲", x: 1142, y: 214, size: 12, rotate: 0, tone: "land" },
  // The Tang and the Underworld
  { text: "大 唐", x: 1000, y: 392, size: 18, rotate: 0, tone: "land" },
  { text: "幽冥界", x: 1040, y: 742, size: 14, rotate: 0, tone: "land" },
  { text: "两界山", x: 978, y: 302, size: 13, rotate: 0, tone: "sight" },
  { text: "鹰愁涧", x: 968, y: 362, size: 13, rotate: 0, tone: "sight" },
  // Along the road
  { text: "乌斯藏", x: 826, y: 420, size: 14, rotate: 0, tone: "land" },
  { text: "黄风岭", x: 796, y: 584, size: 13, rotate: 0, tone: "sight" },
  { text: "号山", x: 716, y: 706, size: 13, rotate: 0, tone: "sight" },
  { text: "黑水河", x: 566, y: 716, size: 13, rotate: 0, tone: "sight" },
  { text: "子母河", x: 562, y: 410, size: 13, rotate: 0, tone: "sight" },
  { text: "金兜山", x: 588, y: 236, size: 13, rotate: 0, tone: "sight" },
  { text: "荆棘岭", x: 310, y: 700, size: 13, rotate: 0, tone: "sight" },
  { text: "盘丝洞", x: 316, y: 584, size: 13, rotate: 0, tone: "sight" },
  { text: "陷空山", x: 300, y: 402, size: 13, rotate: 0, tone: "sight" },
  { text: "凌云渡", x: 108, y: 622, size: 13, rotate: 0, tone: "sight" },
  { text: "雷音寺", x: 30, y: 612, size: 13, rotate: 0, tone: "sight" },
  // The Southern Sea
  { text: "落伽山", x: 556, y: 852, size: 13, rotate: 0, tone: "sight" },
  { text: "紫竹林", x: 556, y: 872, size: 13, rotate: 0, tone: "sight" }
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

/** Hills in ink outline, washed in mineral colour from the top and left bare at the foot. */
function peaks() {
  const all = [];
  for (const range of ranges) {
    for (let i = 0; i < range.count; i += 1) {
      const [x, y] = pointOnLine(range.line, random());
      const offset = (random() + random() - 1) * range.spread;
      all.push({ x: x + offset * 0.8, y: y + offset, size: 8 + random() * 9, hue: range.hue });
    }
  }
  return all
    .sort((a, b) => a.y - b.y)
    .map(({ x, y, size, hue }) => mountain(x, y, size, `${hue}${Math.floor(random() * 3)}`))
    .join("");
}

/** One hill: two curved flanks meeting at a rounded top, a fold line down the lit side. */
function mountain(x, y, size, wash) {
  const lean = (random() - 0.5) * size * 0.6;
  const base = y + size * 0.6;
  const top = y - size * 0.9;
  const d = `M${(x - size).toFixed(1)},${base.toFixed(1)} Q${(x - size * 0.4 + lean).toFixed(1)},${(y - size * 0.1).toFixed(1)} ${(x + lean).toFixed(1)},${top.toFixed(1)} Q${(x + size * 0.5 + lean).toFixed(1)},${(y - size * 0.05).toFixed(1)} ${(x + size).toFixed(1)},${base.toFixed(1)}`;
  const fold = `M${(x + lean).toFixed(1)},${top.toFixed(1)} Q${(x + lean + size * 0.25).toFixed(1)},${y.toFixed(1)} ${(x + size * 0.2).toFixed(1)},${base.toFixed(1)}`;
  return `<path d="${d} Z" fill="url(#${wash})"/><path d="${fold}" fill="none" stroke="#4d3d27" stroke-width="0.7" opacity="0.45"/><path d="${d}" fill="none" stroke="#3f3222" stroke-width="1.05" stroke-linecap="round" opacity="0.78"/>`;
}

const INK = "#3f3222";
const ink = (d, width = 1, extra = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="0.82" ${extra}/>`;
const shape = (d, fill, width = 1) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" opacity="0.92"/>`;
const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;

// The pictures. Each is drawn around 0,0 at a size of about 40 units and placed with `at`.

/** A curved tiled roof, its eaves turned up, on a hall of the given width. */
function hall(width, roof, wall = "#efe3c2") {
  const w = width / 2;
  return (
    shape(`M${-w + 3},0 H${w - 3} V-9 H${-w + 3} Z`, wall) +
    shape(`M${-w - 4},-9 Q${-w},-11 ${-w + 4},-17 H${w - 4} Q${w},-11 ${w + 4},-9 Z`, roof) +
    ink(`M${-w + 4},-17 Q0,-20 ${w - 4},-17`, 0.8)
  );
}

/** A walled city seen from outside: battlements, a gate, a gate tower. Each kingdom has its own roof. */
function city(roof, towers = 1, banner = null) {
  let out = shape("M-22,0 V-9 H-18 V-12 H-14 V-9 H-10 V-12 H-6 V-9 H6 V-12 H10 V-9 H14 V-12 H18 V-9 H22 V0 Z", "#d8c9a3");
  out += shape("M-4,0 V-5 Q0,-9 4,-5 V0 Z", "#4a3a28", 0.8);
  out += at(0, -11, 0.62, hall(26, roof));
  if (towers > 1) out += at(0, -22, 0.42, hall(22, roof));
  if (banner) out += ink("M17,-12 V-27", 0.9) + shape("M17,-27 H26 L23,-23.5 L26,-20 H17 Z", banner, 0.7);
  return out;
}

/** A pagoda of the given number of storeys. */
function pagoda(storeys, roof) {
  let out = "";
  for (let i = 0; i < storeys; i += 1) {
    const w = 9 - i * 1.2;
    const y = -i * 8;
    out += shape(`M${-w + 1.5},${y} H${w - 1.5} V${y - 5} H${-w + 1.5} Z`, "#efe3c2", 0.8) + shape(`M${-w - 2},${y - 5} Q${-w},${y - 6} ${-w + 2},${y - 9} H${w - 2} Q${w},${y - 6} ${w + 2},${y - 5} Z`, roof, 0.8);
  }
  return out + ink(`M0,${-storeys * 8 - 1} V${-storeys * 8 - 8}`, 1) + `<circle cx="0" cy="${-storeys * 8 - 9}" r="1.6" fill="#d6a436" stroke="${INK}" stroke-width="0.6"/>`;
}

/** Tongues of fire. */
function flames(count, spread, height) {
  let out = "";
  for (let i = 0; i < count; i += 1) {
    const x = (i - (count - 1) / 2) * spread + (random() - 0.5) * 3;
    const h = height * (0.7 + random() * 0.5);
    const d = `M${x - 4},0 Q${x - 6},${-h * 0.5} ${x - 1},${-h * 0.62} Q${x - 3},${-h * 0.85} ${x + 1},${-h} Q${x + 1},${-h * 0.7} ${x + 4},${-h * 0.55} Q${x + 6},${-h * 0.3} ${x + 4},0 Z`;
    out += `<path d="${d}" fill="#d9603a" stroke="#8c2f1c" stroke-width="0.8" opacity="0.92"/><path d="M${x - 1.5},0 Q${x - 2.5},${-h * 0.35} ${x + 0.5},${-h * 0.5} Q${x + 2.5},${-h * 0.25} ${x + 1.5},0 Z" fill="#f0b64a" opacity="0.9"/>`;
  }
  return out;
}

/** A cave mouth in a rock face. */
const cave = (rock = "#b9ad90") => shape("M-16,0 Q-17,-16 -6,-22 Q4,-27 13,-19 Q19,-11 16,0 Z", rock) + shape("M-6,0 Q-7,-11 0,-13 Q7,-11 6,0 Z", "#2e2620", 0.8);

/** A pine: a leaning trunk and three flat tiers of needles. */
const pine = () =>
  ink("M0,0 Q2,-10 -1,-22", 1.4) +
  [[-1, -22, 9], [3, -15, 8], [-4, -10, 7]].map(([x, y, w]) => `<path d="M${x - w},${y} Q${x},${y - 6} ${x + w},${y} Z" fill="#5f8a6b" stroke="${INK}" stroke-width="0.7" opacity="0.92"/>`).join("");

/** A crane in flight. */
const crane = () => `<path d="M-9,0 Q-3,-5 0,0 Q4,-6 10,-2 M0,0 L6,3 M0,0 Q-2,3 -6,4" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/><circle cx="6.6" cy="3.2" r="1" fill="#b5402c"/>`;

/** A clump of bamboo. */
const bamboo = () =>
  [-6, 0, 6].map((x, i) => ink(`M${x},0 Q${x + 1.5},-12 ${x - 1 + i},-25`, 1.2, 'stroke="#4f7a52"') + [-22, -15].map((y) => `<path d="M${x},${y + i} q5,-4 9,-1 M${x},${y + 3 + i} q-5,-4 -9,-1" fill="none" stroke="#4f7a52" stroke-width="1.3" stroke-linecap="round"/>`).join("")).join("");

/** A lotus on the water. */
const lotus = () => [-5, 0, 5].map((x) => `<path d="M${x},0 Q${x - 3},-6 ${x},-10 Q${x + 3},-6 ${x},0 Z" fill="#e9b7b8" stroke="#8f4a52" stroke-width="0.7"/>`).join("") + ink("M-9,1 Q0,4 9,1", 0.9);

/** Rough water: curling crests. */
const surf = (rows) => Array.from({ length: rows }, (_, i) => ink(`M-14,${i * 6} q4,-6 8,0 q3,4 6,-1 q4,-6 8,0 q2,3 5,0`, 0.9, 'stroke="#33565d"')).join("");

/** 天宫：云上的南天门. Drawn after the clouds, so that it stands on them. */
const skyGate = () => at(660, 62, 1.05, hall(36, "#d6a436", "#f1d9c9") + shape("M-10,0 V-7 H10 V0 Z", "#b5533c", 0.8) + at(0, -17, 0.6, hall(28, "#d6a436")));

/** The pictures on the sheet: what stands at each place in the novel, beside its station. */
function scenes() {
  const out = [];
  // 长安：帝都，两重城楼
  out.push(at(1068, 528, 0.95, city("#b5533c", 2, "#d6a436")));
  // 五行山：如来的五指所化
  out.push(at(948, 276, 1, [-16, -8, 0, 8, 16].map((x, i) => shape(`M${x - 5},0 Q${x - 5},${-18 - [4, 12, 16, 12, 3][i]} ${x},${-22 - [4, 12, 16, 12, 3][i]} Q${x + 5},${-18 - [4, 12, 16, 12, 3][i]} ${x + 5},0 Z`, "url(#blue1)")).join("") + ink("M-22,0 H22", 0.9)));
  // 高老庄：几间草舍
  out.push(at(858, 438, 0.95, [[-12, 0], [4, -3], [14, 3]].map(([x, y]) => shape(`M${x - 6},${y} V${y - 6} H${x + 6} V${y} Z`, "#efe3c2", 0.8) + shape(`M${x - 8},${y - 6} L${x},${y - 13} L${x + 8},${y - 6} Z`, "#b99a62", 0.8)).join("")));
  // 流沙河：弱水恶浪
  out.push(at(872, 596, 1, surf(3)));
  // 五庄观：道观和人参果树
  out.push(at(836, 678, 0.95, hall(30, "#5f8a8c") + ink("M22,0 Q23,-10 21,-18", 1.6) + `<circle cx="21" cy="-24" r="9" fill="#7ea58e" stroke="${INK}" stroke-width="0.9"/>` + [[18, -27], [24, -24], [20, -21], [25, -29]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#f1e6c8" stroke="${INK}" stroke-width="0.5"/>`).join("")));
  // 白虎岭：一堆白骨
  out.push(at(724, 500, 1.45, ink("M-9,-2 L7,-10 M-8,-10 L8,-2", 2.2, 'stroke="#f3ecd6"') + ink("M-9,-2 L7,-10 M-8,-10 L8,-2", 0.6) + `<circle cx="0" cy="-15" r="5" fill="#f3ecd6" stroke="${INK}" stroke-width="0.8"/><circle cx="-1.8" cy="-15.5" r="1" fill="${INK}"/><circle cx="1.8" cy="-15.5" r="1" fill="${INK}"/>`));
  // 宝象国
  out.push(at(838, 374, 1, city("#c9a24a", 1, "#b5533c")));
  // 平顶山：顶是平的
  out.push(at(700, 270, 1, shape("M-26,0 Q-22,-20 -14,-24 H12 Q22,-20 26,0 Z", "url(#green1)") + ink("M-14,-24 Q-8,-14 -12,0 M12,-24 Q8,-12 13,0", 0.7)));
  // 乌鸡国：御花园的八角琉璃井
  out.push(at(596, 480, 0.92, city("#5f8a8c", 1) + shape("M26,0 V-6 H36 V0 Z", "#cdbf9c", 0.8) + ink("M25,-6 V-14 H37 V-6 M27,-14 L31,-18 L35,-14", 0.9)));
  // 火云洞：洞口的三昧真火
  out.push(at(716, 654, 1.05, cave("#c2a987") + at(0, -24, 0.7, flames(3, 9, 16))));
  // 车迟国
  out.push(at(566, 696, 0.95, city("#7a6a9a", 1, "#efe3c2")));
  // 通天河：驮人过河的老鼋
  out.push(at(462, 540, 1.2, `<ellipse cx="0" cy="0" rx="11" ry="7.5" fill="#8a9a78" stroke="${INK}" stroke-width="0.9"/>` + ink("M-6,-4 L-2,3 M0,-7 V7 M6,-4 L2,3 M-10,0 H10", 0.5) + `<ellipse cx="0" cy="-11" rx="3" ry="4" fill="#a4b08a" stroke="${INK}" stroke-width="0.8"/>` + ink("M-9,-6 L-13,-9 M9,-6 L13,-9 M-9,6 L-13,9 M9,6 L13,9", 1.4)));
  out.push(at(462, 300, 1, surf(2)) + at(460, 690, 1, surf(2)));
  // 女儿国
  out.push(at(486, 388, 0.9, city("#c98a9a", 2)));
  // 火焰山：八百里火焰
  out.push(at(388, 262, 1, [[-44, 0, 0.9], [-22, -4, 1.15], [2, 0, 1.3], [26, -3, 1.1], [48, 2, 0.85]].map(([x, y, k]) => at(x, y, k, shape("M-16,0 Q-10,-14 -2,-20 Q8,-12 16,0 Z", "#c97f5a") + at(0, -16, 0.9, flames(3, 7, 15)))).join("")));
  // 祭赛国：金光寺的宝塔
  out.push(at(334, 442, 1.1, pagoda(4, "#c9a24a")));
  // 朱紫国
  out.push(at(366, 676, 0.95, city("#8f5a9a", 1, "#c9a24a")));
  // 狮驼岭：骷髅若岭，骸骨如林
  out.push(at(232, 686, 1.1, [[-10, 0], [2, -3], [12, 1], [-3, -11], [8, -9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.4" fill="#f3ecd6" stroke="${INK}" stroke-width="0.8"/><circle cx="${x - 1.5}" cy="${y - 0.5}" r="0.9" fill="${INK}"/><circle cx="${x + 1.5}" cy="${y - 0.5}" r="0.9" fill="${INK}"/>`).join("")));
  // 比丘国：城门外一排鹅笼
  out.push(at(208, 534, 0.9, city("#6f97a6", 1) + [28, 36, 44].map((x) => shape(`M${x - 3},0 V-6 Q${x},-9 ${x + 3},-6 V0 Z`, "#d9c48f", 0.7) + ink(`M${x},-9 V0`, 0.5)).join("")));
  // 无底洞
  out.push(at(314, 374, 1.05, cave("#a9a595")));
  // 天竺国：月里的玉兔
  out.push(at(172, 380, 0.85, city("#d6a436", 2)) + `<circle cx="198" cy="350" r="7" fill="#f6efd9" stroke="${INK}" stroke-width="0.8"/>`);
  // 灵山：雷音寺和佛光
  out.push(at(42, 508, 0.85, Array.from({ length: 9 }, (_, i) => ink(`M0,-16 L${Math.cos(Math.PI * (1 + (i + 1) / 10)) * 30},${-16 + Math.sin(Math.PI * (1 + (i + 1) / 10)) * 30}`, 0.8, 'stroke="#c9963a"')).join("") + `<circle cx="0" cy="-16" r="10" fill="#f3dfa0" opacity="0.8"/>` + at(0, 0, 0.8, hall(34, "#d6a436") + at(0, -17, 0.6, hall(26, "#d6a436")))));
  // 三星洞：斜月三星
  out.push(at(178, 112, 1, `<path d="M0,-12 A12,12 0 1 0 10,6 A9,9 0 1 1 0,-12 Z" fill="#f3dfa0" stroke="${INK}" stroke-width="0.9"/>` + [[16, -16], [24, -6], [19, 6]].map(([x, y]) => `<path d="M${x},${y - 4} L${x + 1.2},${y - 1.2} L${x + 4},${y} L${x + 1.2},${y + 1.2} L${x},${y + 4} L${x - 1.2},${y + 1.2} L${x - 4},${y} L${x - 1.2},${y - 1.2} Z" fill="#f3dfa0" stroke="${INK}" stroke-width="0.6"/>`).join("")));
  // 花果山：水帘洞的瀑布
  out.push(at(1162, 302, 1.05, shape("M-12,6 Q-12,-18 -2,-24 Q10,-20 12,6 Z", "url(#green0)") + `<path d="M-4,-14 Q-5,-2 -4,7 H4 Q5,-2 4,-14 Z" fill="#f4f7f2" stroke="#33565d" stroke-width="0.6"/>` + ink("M-2,-12 V6 M0,-13 V6 M2,-12 V6", 0.5, 'stroke="#5f8a96"')));
  // 蓬莱：松与鹤
  out.push(at(1064, 136, 0.95, pine()) + at(1046, 168, 0.9, crane()) + at(1128, 78, 0.7, crane()));
  // 东海龙宫：水下的宫阙
  out.push(at(1112, 600, 1.1, hall(26, "#5f8a96", "#cfe0d8")) + at(1112, 572, 0.9, surf(1)));
  // 普陀山：紫竹与莲花
  out.push(at(612, 846, 0.7, bamboo()) + at(700, 868, 0.8, lotus()) + at(586, 880, 0.7, lotus()));
  // 地府：鬼门关
  out.push(at(1016, 712, 0.8, shape("M-14,0 V-16 H14 V0 H7 V-7 Q0,-13 -7,-7 V0 Z", "#4a4038") + shape("M-17,-16 Q-14,-18 -11,-23 H11 Q14,-18 17,-16 Z", "#2e2a26") + `<path d="M-20,-4 q2,-6 0,-10 q4,3 3,10 Z M20,-2 q-2,-6 0,-10 q-4,3 -3,10 Z" fill="#9fc2b0" opacity="0.9"/>`));
  // 海上：一叶木筏，石猴求道
  out.push(at(1090, 380, 0.8, ink("M-10,0 H10 M-8,2 H8", 1.4) + ink("M0,0 V-14", 0.9) + shape("M0,-14 Q8,-9 0,-4 Z", "#efe3c2", 0.7)));
  return out.join("");
}

/** The sea: a field of overlapping scales, the way water is drawn on a painted map. */
const seaPattern = `<pattern id="scales" width="26" height="13" patternUnits="userSpaceOnUse"><path d="M0,13 A13,13 0 0 1 26,13 M-13,6.5 A13,13 0 0 1 13,6.5 M13,6.5 A13,13 0 0 1 39,6.5 M5,13 A8,8 0 0 1 21,13" fill="none" stroke="#3f6b72" stroke-width="0.8" opacity="0.38"/></pattern>`;

/** One auspicious cloud: a curled head on a flat foot, with a tail drawn out to one side. */
function cloud(x, y, w, flip = 1) {
  const h = w * 0.34;
  const k = flip;
  const d = `M${x - (k * w) / 2},${y} q${-k * w * 0.1},${-h * 0.55} ${k * w * 0.1},${-h * 0.6} q${k * w * 0.02},${-h * 0.6} ${k * w * 0.22},${-h * 0.42} q${k * w * 0.12},${-h * 0.55} ${k * w * 0.3},${-h * 0.12} q${k * w * 0.2},${-h * 0.2} ${k * w * 0.24},${h * 0.44} q${k * w * 0.3},${h * 0.2} ${k * w * 0.5},${h * 0.7} q${-k * w * 0.4},${-h * 0.1} ${-k * w * 0.64},0 Z`;
  const curl = `M${x - k * w * 0.2},${y - h * 0.22} q${k * w * 0.02},${-h * 0.55} ${k * w * 0.18},${-h * 0.4} q${k * w * 0.1},${h * 0.2} ${-k * w * 0.02},${h * 0.34} q${-k * w * 0.07},${-h * 0.02} ${-k * w * 0.05},${-h * 0.14}`;
  const curl2 = `M${x + k * w * 0.12},${y - h * 0.16} q${k * w * 0.02},${-h * 0.4} ${k * w * 0.14},${-h * 0.28} q${k * w * 0.07},${h * 0.16} ${-k * w * 0.03},${h * 0.24}`;
  return `<path d="${d}" fill="#f8f1dc" opacity="0.95"/><path d="${d}" fill="none" stroke="#b98f3c" stroke-width="2.4" opacity="0.22"/><path d="${d}" fill="none" stroke="#4d3d27" stroke-width="1" opacity="0.7"/><path d="${curl}" fill="none" stroke="#4d3d27" stroke-width="0.9" opacity="0.6"/><path d="${curl2}" fill="none" stroke="#4d3d27" stroke-width="0.8" opacity="0.5"/>`;
}

/** Heaven: a gold haze and a bank of cloud along the top of the sheet, thickest around the Heavenly Palace. */
function heaven() {
  let out = `<path d="M400,-10 H990 V96 Q900,150 800,132 Q700,176 600,160 Q500,170 430,120 Z" fill="#f2dc9c" opacity="0.55" filter="url(#soft)"/>`;
  const puffs = [];
  for (let i = 0; i < 34; i += 1) {
    const x = 440 + random() * 530;
    const near = 1 - Math.min(1, Math.abs(x - 620) / 380);
    puffs.push([x, 34 + random() * (64 + near * 58), 50 + random() * 42, random() > 0.5 ? 1 : -1]);
  }
  for (const [x, y, w, flip] of puffs.sort((a, b) => a[1] - b[1])) out += cloud(x, y, w, flip);
  // A few stray clouds over the land and sea, so the sky is not only at the top.
  for (const [x, y, w, flip] of [[250, 118, 46, 1], [1010, 300, 40, -1], [128, 660, 40, 1], [300, 806, 44, -1], [900, 842, 40, 1], [1110, 620, 36, -1]]) out += cloud(x, y, w, flip);
  return out;
}

/** The fret that runs round the edge of the sheet. */
const fretPattern = `<pattern id="fret" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M1,15 V3 H13 V11 H5 V7 H9" fill="none" stroke="#6a5230" stroke-width="1.3" opacity="0.6"/></pattern>`;

/** The washes hills are filled with: mineral colour at the top, running out to bare paper at the foot. */
const washes = Object.entries(hues)
  .flatMap(([name, colours]) => colours.map((colour, i) => `<linearGradient id="${name}${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${colour}"/><stop offset="62%" stop-color="${colour}" stop-opacity="0.75"/><stop offset="100%" stop-color="#eddfb6" stop-opacity="0.35"/></linearGradient>`))
  .join("");

const tones = {
  water: { fill: "#3f646b", opacity: 0.75, style: "italic" },
  land: { fill: "#5f4a2c", opacity: 0.6, style: "normal" },
  title: { fill: "#4d3a20", opacity: 0.72, style: "normal" },
  verdict: { fill: "#5f4a2c", opacity: 0.62, style: "normal" },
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
  const gulfMarks = gulfs.map((gulf) => smoothPath(gulf, true));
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
    <filter id="softest"><feGaussianBlur stdDeviation="44"/></filter>
    ${seaPattern}
    ${fretPattern}
    ${washes}
    <linearGradient id="deep" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bcd3c6"/><stop offset="100%" stop-color="#93b8b4"/></linearGradient>
    <clipPath id="land"><path d="${land}"/></clipPath>
    <clipPath id="sea"><path clip-rule="evenodd" d="M-60,-60 H${WIDTH + 60} V${HEIGHT + 60} H-60 Z ${land} ${gulfMarks.join(" ")}"/></clipPath>
    <radialGradient id="edge" cx="50%" cy="50%" r="75%"><stop offset="62%" stop-color="#5a4424" stop-opacity="0"/><stop offset="100%" stop-color="#5a4424" stop-opacity="0.2"/></radialGradient>
    <radialGradient id="shade" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#3d3226" stop-opacity="0.5"/><stop offset="100%" stop-color="#3d3226" stop-opacity="0"/></radialGradient>
  </defs>
  <g filter="url(#paper)">
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#deep)"/>
    <g clip-path="url(#sea)"><rect width="${WIDTH}" height="${HEIGHT}" fill="url(#scales)"/></g>
    <g filter="url(#hand)">
      <path d="${land}" fill="#6f8f8c" opacity="0.5" filter="url(#soft)"/>
      <path d="${land}" fill="#eddfb6"/>
      <g clip-path="url(#land)" filter="url(#softest)">
        <ellipse cx="260" cy="470" rx="330" ry="260" fill="#e3c488" opacity="0.6"/>
        <ellipse cx="700" cy="470" rx="260" ry="240" fill="#dcd6a0" opacity="0.5"/>
        <ellipse cx="1030" cy="430" rx="110" ry="260" fill="#bfd0a0" opacity="0.7"/>
        <ellipse cx="200" cy="10" rx="330" ry="50" fill="#c9cdc0" opacity="0.8"/>
        <ellipse cx="390" cy="270" rx="110" ry="70" fill="#d98a5a" opacity="0.5"/>
        <ellipse cx="80" cy="520" rx="90" ry="110" fill="#f0d78a" opacity="0.55"/>
      </g>
      <path d="${land}" fill="none" stroke="#3f6b72" stroke-width="7" opacity="0.18"/>
      <path d="${land}" fill="none" stroke="#5c4a30" stroke-width="1.6" opacity="0.7"/>
      <g fill="#eddfb6" stroke="#5c4a30" stroke-width="1.4">${isles}<path d="${smoothPath(eastShore, true)}"/></g>
      ${gulfMarks.map((d) => `<path d="${d}" fill="#a9c6be"/><path d="${d}" fill="url(#scales)"/><path d="${d}" fill="none" stroke="#5c4a30" stroke-width="1.5" opacity="0.7" clip-path="url(#land)"/>`).join("")}
      <ellipse cx="1050" cy="704" rx="74" ry="56" fill="url(#shade)"/>
      ${riverMarks}
      ${peaks()}
      ${scenes()}
    </g>
    ${heaven()}
    <g filter="url(#hand)">${skyGate()}</g>
    ${nameMarks()}
    <g transform="translate(30 806)">
      <rect width="190" height="74" rx="3" fill="#f3e8c8" opacity="0.9"/>
      <rect x="0.5" y="0.5" width="189" height="73" rx="3" fill="none" stroke="#4d3a20" stroke-width="1.4" opacity="0.75"/>
      <rect x="4.5" y="4.5" width="181" height="65" rx="2" fill="none" stroke="#4d3a20" stroke-width="0.6" opacity="0.6"/>
      <text x="16" y="42" font-size="32" letter-spacing="5" fill="#3a2b17" opacity="0.88">${sheetTitle}</text>
      <text x="17" y="62" font-size="13" letter-spacing="5" fill="#3a2b17" opacity="0.7">${sheetSubtitle}</text>
      <rect x="140" y="14" width="36" height="36" rx="3" fill="#a8372a" opacity="0.88"/>
      <text x="158" y="30" font-size="13" text-anchor="middle" fill="#f6ead0">${sealText[0]}</text>
      <text x="158" y="45" font-size="13" text-anchor="middle" fill="#f6ead0">${sealText[1]}</text>
    </g>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#edge)"/>
    <path fill-rule="evenodd" d="M0,0 H${WIDTH} V${HEIGHT} H0 Z M16,16 V${HEIGHT - 16} H${WIDTH - 16} V16 Z" fill="#e6d6ac"/>
    <path fill-rule="evenodd" d="M0,0 H${WIDTH} V${HEIGHT} H0 Z M16,16 V${HEIGHT - 16} H${WIDTH - 16} V16 Z" fill="url(#fret)"/>
    <rect x="16" y="16" width="${WIDTH - 32}" height="${HEIGHT - 32}" fill="none" stroke="#4d3a20" stroke-width="1.6" opacity="0.7"/>
    <rect x="0.7" y="0.7" width="${WIDTH - 1.4}" height="${HEIGHT - 1.4}" fill="none" stroke="#4d3a20" stroke-width="1.4" opacity="0.7"/>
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
