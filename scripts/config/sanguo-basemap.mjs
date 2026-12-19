// Draws the Three Kingdoms basemap as a three-colour woodblock print: flat blocks of colour for Wei
// (blue), Shu (green) and Wu (red) pressed on paper, the rivers left as bare paper between them, and
// the cities, passes, camps and hills drawn the way the maps of strategy games draw them, each city's
// roofs and flags in the colour of the kingdom that holds it. It is meant to look unlike the other sheets, which are all
// warm paper with painted hills.
//   pnpm --filter @hudson-hustle/game-data build
//   node scripts/config/sanguo-basemap.mjs                   writes apps/web/public/basemaps/sanguo-v2.webp
//   node scripts/config/sanguo-basemap.mjs --preview out.png also draws the routes on top, to check by eye
// Nothing here is surveyed geography. The kingdoms lie as the novel has them: Wei the north, Shu the
// south-west behind the Qinling, Wu the south-east behind the Yangtze, Jingzhou bare paper in the
// middle because all three claim it, and the lands outside the three kingdoms grey at three corners.
// The drawing is an SVG rendered by the Chromium that Playwright installs; `cwebp` writes the file.
import { renderSheet } from "./lib/render-sheet.mjs";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
// Basemaps are served to be kept for a year and never asked for again (vercel.json), so a changed
// picture must have a new name: raise the number here and in the snapshot's visuals.json together.
const outPath = path.join(rootDir, "apps/web/public/basemaps/sanguo-v2.webp");
/** The names on the sheet are set in LXGW WenKai, from the subset the app serves (see sanguo-font-subset.mjs). */
const fontPath = path.join(rootDir, "apps/web/public/fonts/lxgw-wenkai-sanguo-medium.woff2");
/** The title is written in Ma Shan Zheng, from the subset the app serves for the name seals (see people-font-subset.mjs). */
const brushFontPath = path.join(rootDir, "apps/web/public/fonts/ma-shan-zheng-people.woff2");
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
const random = seededRandom(220);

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

const PAPER = "#f4ecd8";
/** How strongly the hills, woods and pictures are printed: an under-print, not a second board. */
const UNDERPRINT = 0.42;
const INK = "#33291f";
// One block of colour per kingdom, and a darker pressing of the same colour for what is printed on it.
// The blocks are kept pale, and everything drawn on them is printed faintly (see `UNDERPRINT`): the
// sheet lies under the routes, and a route tile has to be the strongest colour wherever it sits.
const blocks = {
  wei: { fill: "#dde7ef", deep: "#5f86ad" },
  shu: { fill: "#deead7", deep: "#5d9460" },
  wu: { fill: "#f6e0d8", deep: "#c2604a" },
  outside: { fill: "#e9e5da", deep: "#8a8375" }
};

// The blocks, each a closed outline. They overlap a little under the rivers and the paper gaps, which
// are drawn over them. Jingzhou is not a block: it is the paper left between the three.
const regions = [
  { realm: "wei", outline: [[-20, -20], [1220, -20], [1220, 492], [1062, 508], [960, 524], [884, 548], [800, 556], [722, 470], [694, 344], [600, 322], [470, 330], [330, 316], [200, 330], [60, 318], [-20, 322]] },
  { realm: "shu", outline: [[-20, 352], [60, 348], [200, 360], [330, 346], [452, 362], [436, 482], [418, 600], [426, 704], [404, 800], [384, 920], [-20, 920]] },
  { realm: "wu", outline: [[806, 590], [884, 580], [960, 556], [1062, 540], [1220, 524], [1220, 920], [808, 920], [800, 836], [812, 700]] },
  { realm: "outside", outline: [[-20, -20], [214, -20], [206, 96], [176, 176], [80, 196], [-20, 190]] },
  { realm: "outside", outline: [[1016, -20], [1220, -20], [1220, 188], [1120, 180], [1038, 150], [1010, 70]] },
  { realm: "outside", outline: [[-20, 826], [90, 830], [200, 824], [250, 858], [404, 872], [620, 876], [800, 870], [808, 920], [-20, 920]] }
];

// Rivers: bare paper, with a thin ink line down each bank.
const rivers = [
  { name: "huanghe", width: 15, line: [[236, -20], [262, 60], [332, 126], [392, 186], [470, 198], [560, 204], [650, 190], [740, 174], [850, 188], [960, 196], [1070, 178], [1220, 146]] },
  { name: "changjiang", width: 17, line: [[-20, 806], [90, 812], [200, 806], [292, 790], [336, 712], [404, 676], [436, 722], [506, 730], [560, 784], [650, 800], [760, 792], [850, 772], [920, 744], [1000, 724], [1046, 660], [1060, 612], [1120, 584], [1220, 556]] },
  { name: "hanshui", width: 9, line: [[226, 462], [330, 452], [436, 474], [520, 458], [584, 470], [660, 500], [740, 560], [790, 640], [806, 730], [800, 780]] },
  { name: "weishui", width: 6, line: [[150, 304], [240, 296], [330, 290], [392, 264], [418, 200]] }
];

// Hills, cut as plain triangles in two pressings. A line of them is scattered around each `line`.
const ranges = [
  { realm: "shu", spread: 9, count: 12, size: 15, line: [[40, 338], [150, 342], [260, 336], [360, 332], [452, 340]] }, // 秦岭
  { realm: "shu", spread: 14, count: 7, size: 15, line: [[50, 480], [84, 540], [62, 600], [58, 670]] }, // 蜀道西侧
  { realm: "shu", spread: 12, count: 4, size: 14, line: [[258, 590], [300, 626], [296, 668]] }, // 巴山
  { realm: "shu", spread: 10, count: 4, size: 14, line: [[412, 540], [428, 600], [436, 664]] }, // 巫山
  { realm: "wei", spread: 12, count: 4, size: 14, line: [[694, 50], [684, 96], [676, 140]] }, // 太行
  { realm: "wei", spread: 10, count: 3, size: 13, line: [[880, 498], [920, 514]] }, // 大别山
  { realm: "outside", spread: 14, count: 5, size: 17, line: [[1050, 44], [1150, 52], [1184, 128]] }, // 白狼山
  { realm: "outside", spread: 14, count: 5, size: 17, line: [[36, 40], [70, 96], [176, 40]] }, // 祁连
  { realm: "outside", spread: 8, count: 5, size: 12, line: [[300, 888], [520, 890], [770, 888]] }, // 南荒
  { realm: "wu", spread: 12, count: 5, size: 13, line: [[870, 860], [1000, 866], [1150, 800], [1176, 726]] } // 江南丘陵
];

// Woods, each a patch of trees: the Sichuan basin, the south bank, the plain.
const forests = [
  { realm: "shu", at: [330, 500], rx: 40, ry: 18, count: 8 },
  { realm: "shu", at: [84, 800], rx: 36, ry: 10, count: 5 },
  { realm: "wu", at: [1040, 690], rx: 30, ry: 16, count: 6 },
  { realm: "wei", at: [1000, 180], rx: 28, ry: 10, count: 5 }
];

// Names written on the sheet. Kept clear of routes and station names; `--preview` shows any that are not.
export const sheetTitle = "三国演义";
export const sheetSubtitle = "三分天下";
/** The kingdom names, each printed large in its own colour. */
export const realmMarks = [
  { text: "魏", realm: "wei", x: 936, y: 374, size: 132, sub: "曹氏 · 据中原" },
  { text: "蜀", realm: "shu", x: 300, y: 566, size: 128, sub: "刘氏 · 据西川" },
  { text: "吴", realm: "wu", x: 1092, y: 838, size: 124, sub: "孙氏 · 据江东" }
];
export const names = [
  { text: "荆 州", x: 606, y: 568, size: 36, rotate: 0, tone: "jing", brush: true },
  { text: "三家必争", x: 616, y: 586, size: 12, rotate: 0, tone: "jing" },
  { text: "西 凉", x: 24, y: 180, size: 17, rotate: 0, tone: "outside" },
  { text: "乌 桓", x: 1132, y: 168, size: 17, rotate: 0, tone: "outside" },
  { text: "南 蛮", x: 176, y: 872, size: 17, rotate: 0, tone: "outside" },
  { text: "黄 河", x: 486, y: 186, size: 14, rotate: 2, tone: "water" },
  { text: "长 江", x: 652, y: 812, size: 15, rotate: -4, tone: "water" },
  { text: "汉水", x: 356, y: 446, size: 12, rotate: 3, tone: "water" },
  { text: "渭水", x: 196, y: 286, size: 12, rotate: -5, tone: "water" },
  { text: "秦 岭", x: 356, y: 322, size: 13, rotate: 0, tone: "sight" },
  { text: "巫峡", x: 470, y: 652, size: 12, rotate: 0, tone: "sight" },
  { text: "乌巢", x: 884, y: 232, size: 12, rotate: 0, tone: "sight" },
  { text: "博望坡", x: 668, y: 372, size: 12, rotate: 0, tone: "sight" },
  { text: "卧龙冈", x: 462, y: 540, size: 12, rotate: 0, tone: "sight" },
  { text: "子午谷", x: 220, y: 428, size: 12, rotate: 0, tone: "sight" },
  { text: "阴平", x: 44, y: 566, size: 12, rotate: 0, tone: "sight" },
  { text: "石头城", x: 1144, y: 606, size: 12, rotate: 0, tone: "sight" }
];

const tones = {
  jing: { fill: "#6a5c48", opacity: 0.36 },
  outside: { fill: blocks.outside.deep, opacity: 0.95 },
  water: { fill: "#5f7f93", opacity: 0.6 },
  sight: { fill: INK, opacity: 0.38 }
};

const ink = (d, width = 1.2, extra = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const shape = (d, fill = PAPER, width = 1.2) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"/>`;
const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;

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

// What a hill's shaded side is printed in, by the block it stands on, and the bare rock of its lit side.
const ROCK = "#efe6cf";
const shade = { wei: "#4f7396", shu: "#4a7a50", wu: "#a9523c", outside: "#756e60" };

/**
 * One peak of a range, as the maps of strategy games draw them: a jagged ridge with a lit face of bare
 * rock, a shaded face in the block's dark colour, and a few strokes down the lit side. The tall ones
 * carry snow.
 */
function peak(x, y, size, realm) {
  const s = size;
  const lean = (random() - 0.5) * s * 0.3;
  const top = [x + lean, y - s];
  const n = (value) => value.toFixed(1);
  const outline = `M${n(x - s)},${n(y)} L${n(x - s * 0.5)},${n(y - s * 0.42)} L${n(x - s * 0.3)},${n(y - s * 0.36)} L${n(top[0])},${n(top[1])} L${n(x + s * 0.36)},${n(y - s * 0.5)} L${n(x + s * 0.55)},${n(y - s * 0.56)} L${n(x + s)},${n(y)}`;
  const dark = `M${n(top[0])},${n(top[1])} L${n(x + s * 0.36)},${n(y - s * 0.5)} L${n(x + s * 0.55)},${n(y - s * 0.56)} L${n(x + s)},${n(y)} L${n(x + s * 0.2)},${n(y)} L${n(x + s * 0.02 + lean * 0.5)},${n(y - s * 0.46)} Z`;
  const strokes = [0.28, 0.52].map((t) => `M${n(top[0] - s * t)},${n(top[1] + s * (t + 0.16))} l${n(-s * 0.1)},${n(s * 0.26)}`).join(" ");
  const snow = size > 17 ? `<path d="M${n(top[0] - s * 0.17)},${n(top[1] + s * 0.2)} L${n(top[0])},${n(top[1])} L${n(top[0] + s * 0.14)},${n(top[1] + s * 0.2)} L${n(top[0])},${n(top[1] + s * 0.3)} Z" fill="#fbf8ef"/>` : "";
  return `<path d="${outline} Z" fill="${ROCK}"/><path d="${dark}" fill="${shade[realm]}"/>${snow}<path d="${strokes}" fill="none" stroke="${INK}" stroke-width="0.8" stroke-linecap="round" opacity="0.6"/><path d="${outline}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/>`;
}

/** The ranges: peaks spread along each line, the nearer ones drawn over the farther. */
function peaks() {
  const all = [];
  for (const range of ranges) {
    for (let i = 0; i < range.count; i += 1) {
      const [x, y] = pointOnLine(range.line, (i + random()) / range.count);
      const offset = (random() + random() - 1) * range.spread;
      all.push({ x: x + offset * 0.6, y: y + offset, size: (range.size ?? 13) * (0.75 + random() * 0.6), realm: range.realm });
    }
  }
  return all
    .sort((a, b) => a.y - b.y)
    .map(({ x, y, size, realm }) => peak(x, y, size, realm))
    .join("");
}

/** The woods: round-headed trees in the block's dark colour, the nearer ones over the farther. */
function woods() {
  const all = [];
  for (const wood of forests) {
    for (let i = 0; i < wood.count; i += 1) {
      const angle = random() * Math.PI * 2;
      const reach = Math.sqrt(random());
      all.push({ x: wood.at[0] + Math.cos(angle) * reach * wood.rx, y: wood.at[1] + Math.sin(angle) * reach * wood.ry, r: 3.6 + random() * 2.2, realm: wood.realm });
    }
  }
  const n = (value) => value.toFixed(1);
  return all
    .sort((a, b) => a.y - b.y)
    .map(({ x, y, r, realm }) => `<path d="M${n(x)},${n(y + r * 1.5)} V${n(y + r * 0.4)}" stroke="${INK}" stroke-width="1"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 1.15)}" fill="${shade[realm]}" stroke="${INK}" stroke-width="0.8"/><path d="M${n(x - r * 0.4)},${n(y - r * 0.3)} q${n(r * 0.3)},${n(-r * 0.5)} ${n(r * 0.7)},${n(-r * 0.3)}" fill="none" stroke="${PAPER}" stroke-width="0.8" opacity="0.7"/>`)
    .join("");
}

// The pictures. Each is drawn around 0,0 at a size of about 40 units and placed with `at`. One ink
// line, paper inside, and at most one spot of colour.
const RED = "#c2452f";

const STONE = "#e8dfc6";
const STONE_SIDE = "#b9ad8d";

/** A hall under a tiled roof with upturned eaves, on a wall of the given width. */
function hall(width, roof = INK) {
  const w = width / 2;
  return shape(`M${-w + 3},0 H${w - 3} V-8 H${-w + 3} Z`) + shape(`M${-w - 4},-8 Q${-w},-9.5 ${-w + 5},-16 H${w - 5} Q${w},-9.5 ${w + 4},-8 Z`, roof) + ink(`M${-w + 5},-16 H${w - 5}`, 1.6);
}

/** A flag on a pole, flying to the right. */
const flag = (x, y, colour, height = 16) => ink(`M${x},${y} V${y - height}`, 1) + shape(`M${x},${y - height} h11 l-3.4,3.6 l3.4,3.6 h-11 Z`, colour, 0.8);

/**
 * A walled city as the maps of strategy games draw one: seen from above its south gate, so that the
 * ground inside and the east wall show, with a gate tower over the gate and a tower at each corner.
 * `rank` 1 is a town, 2 a great city (a hall inside), 3 a capital (a palace of two storeys). The roofs
 * and the flags are in the colour of whoever holds it.
 */
function city(rank = 1, colour = INK) {
  const w = 18 + rank * 4;
  const d = 7 + rank;
  let out = "";
  out += shape(`M${-w + d},${-12 - d} H${w + d} V${-d} H${-w + d} Z`, STONE_SIDE, 1);
  out += shape(`M${-w},-12 L${-w + d},${-12 - d} H${w + d} L${w},-12 Z`, "#f1ead6", 1);
  if (rank >= 2) out += at(d / 2 + 1, -13 - d / 2, rank === 3 ? 0.95 : 0.8, hall(22, colour) + (rank === 3 ? at(0, -16, 0.72, hall(20, colour)) : ""));
  out += shape(`M${w},0 L${w + d},${-d} V${-12 - d} L${w},-12 Z`, STONE_SIDE, 1);
  let teeth = `M${-w},0 V-12`;
  for (let x = -w; x < w - 0.1; x += 4) teeth += " v-3 h2 v3 h2";
  out += shape(`${teeth} V0 Z`, STONE);
  out += ink(`M${-w},-6.5 H${w}`, 0.6, 'opacity="0.45"');
  out += shape("M-4,0 V-6 Q0,-10.5 4,-6 V0 Z", INK, 0.8);
  out += at(0, -14, 0.56, hall(26, colour));
  for (const x of [-w, w]) out += shape(`M${x - 3},0 V-16 H${x + 3} V0 Z`, STONE) + shape(`M${x - 4.5},-16 L${x},-22 L${x + 4.5},-16 Z`, colour, 0.9);
  out += flag(w + d - 1, -12 - d, colour, 13);
  if (rank === 3) out += flag(-w + d + 2, -12 - d, colour, 13);
  return out;
}

/** A pass: a wall and a gate tower shut between two crags. */
const pass = (colour = INK) =>
  shape("M-30,0 L-25,-16 L-21,-13 L-16,-30 L-11,-17 L-9,0 Z", ROCK) +
  `<path d="M-16,-30 L-11,-17 L-9,0 H-15 L-15.5,-16 Z" fill="${INK}" opacity="0.55"/>` +
  shape("M30,0 L25,-20 L21,-16 L15,-34 L11,-18 L9,0 Z", ROCK) +
  `<path d="M15,-34 L21,-16 L25,-20 L30,0 H22 L19,-17 Z" fill="${INK}" opacity="0.55"/>` +
  shape("M-10,0 V-12 h2 v-2.5 h2.4 v2.5 h2.4 v-2.5 h2.4 v2.5 h2.4 v-2.5 h2.4 v2.5 h2.4 v-2.5 h2.4 v2.5 H10 V0 Z", STONE) +
  shape("M-3,0 V-5 Q0,-8.5 3,-5 V0 Z", INK, 0.8) +
  at(0, -14, 0.5, hall(26, colour)) +
  flag(7, -14, colour, 12);

/** Tongues of fire. */
function flames(count, spread, height) {
  let out = "";
  for (let i = 0; i < count; i += 1) {
    const x = (i - (count - 1) / 2) * spread;
    const h = height * (0.75 + random() * 0.45);
    out += `<path d="M${x - 4},0 Q${x - 6},${-h * 0.5} ${x - 1},${-h * 0.62} Q${x - 3},${-h * 0.85} ${x + 1},${-h} Q${x + 1},${-h * 0.7} ${x + 4},${-h * 0.55} Q${x + 6},${-h * 0.3} ${x + 4},0 Z" fill="${RED}" stroke="${INK}" stroke-width="0.9"/>`;
  }
  return out;
}

/** A soldier's tent. */
const tent = (x = 0, y = 0) => shape(`M${x - 9},${y} Q${x - 4},${y - 5} ${x},${y - 13} Q${x + 4},${y - 5} ${x + 9},${y} Z`) + shape(`M${x - 2.2},${y} L${x},${y - 6} L${x + 2.2},${y} Z`, INK, 0.6) + ink(`M${x},${y - 13} V${y - 17}`, 0.9);

/** A camp: tents behind a palisade, under a flag. */
const camp = (colour = INK, tents = 3) =>
  Array.from({ length: tents }, (_, i) => tent((i - (tents - 1) / 2) * 15, i % 2 ? -4 : 0)).join("") +
  ink(Array.from({ length: tents * 4 + 1 }, (_, i) => `M${(i - tents * 2) * 4},5 v-5`).join(" "), 1) +
  ink(`M${-tents * 8},3 H${tents * 8}`, 0.8) +
  flag(tents * 7.5 + 2, 2, colour, 22);

/** A hill in outline, of the given half-width and height. */
const hill = (w, h) =>
  shape(`M${-w},0 L${-w * 0.5},${-h * 0.45} L${-w * 0.3},${-h * 0.38} L0,${-h} L${w * 0.36},${-h * 0.52} L${w * 0.55},${-h * 0.58} L${w},0 Z`, ROCK) +
  `<path d="M0,${-h} L${w * 0.36},${-h * 0.52} L${w * 0.55},${-h * 0.58} L${w},0 H${w * 0.2} L${w * 0.04},${-h * 0.46} Z" fill="${INK}" opacity="0.5"/>` +
  ink(`M${-w * 0.3},${-h * 0.62} l${-w * 0.1},${h * 0.26} M${-w * 0.52},${-h * 0.3} l${-w * 0.08},${h * 0.2}`, 0.8);

/** A cave mouth in a rock face. */
const cave = () => shape("M-16,0 Q-17,-16 -6,-22 Q4,-27 13,-19 Q19,-11 16,0 Z") + shape("M-6,0 Q-7,-11 0,-13 Q7,-11 6,0 Z", INK, 0.8);

/** Water: rows of short waves. */
const waves = (rows, width = 14) => Array.from({ length: rows }, (_, i) => ink(`M${-width},${i * 6} q${width / 4},-5 ${width / 2},0 q${width / 4},5 ${width / 2},0 q${width / 4},-5 ${width / 2},0`, 1)).join("");

/** A war junk: a hull, a mast and a battened sail. */
const junk = (sail = PAPER) => shape("M-14,0 Q-10,7 10,6 L16,-2 H-16 Z") + ink("M0,-2 V-24", 1.1) + shape("M1,-23 H13 Q15,-13 12,-4 H1 Z", sail, 0.9) + ink("M1,-17 H13.6 M1,-11 H13.4", 0.6);

/** A pine: a leaning trunk and three flat tiers of needles. */
const pine = () => ink("M0,0 Q2,-10 -1,-22", 1.5) + [[-1, -22, 9], [3, -15, 8], [-4, -10, 7]].map(([x, y, w]) => shape(`M${x - w},${y} Q${x},${y - 6} ${x + w},${y} Z`, blocks.shu.deep, 0.8)).join("");

/** A tree in blossom. */
const blossom = (x = 0) => ink(`M${x},0 Q${x + 2},-8 ${x - 1},-15 M${x},-9 l6,-5 M${x},-6 l-6,-5`, 1.3) + [[-7, -13], [0, -18], [7, -15], [-3, -22], [5, -21]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${dy}" r="3.3" fill="#e79aa6" stroke="${INK}" stroke-width="0.7"/>`).join("");

/** A plank bridge on posts. */
const bridge = (broken = false) => ink("M-20,-4 H20", 2.4) + ink("M-14,-4 V5 M-5,-4 V5 M5,-4 V5 M14,-4 V5", 1.1) + (broken ? `<rect x="-3" y="-8" width="7" height="8" fill="${PAPER}" stroke="none"/>` + ink("M-3,-4 l2,5 M4,-4 l-1,6", 1) : "");

/** A thatched hut. */
const hut = (x = 0, y = 0) => shape(`M${x - 8},${y} V${y - 7} H${x + 8} V${y} Z`, PAPER, 1) + shape(`M${x - 11},${y - 7} L${x},${y - 16} L${x + 11},${y - 7} Z`, "#c9ac6a", 1);

/** The pictures on the sheet: what stands at each place in the novel, beside its station. */
function scenes() {
  const out = [];
  // 西凉：毡帐和战马的旗
  out.push(at(170, 92, 1, camp(blocks.outside.deep, 2)));
  // 白狼山：风沙里的山
  out.push(at(1150, 62, 0.8, hill(18, 24) + at(16, 0, 0.7, hill(16, 22)) + ink("M-30,-18 q6,-4 12,0 M-34,-10 q6,-4 12,0", 0.9)));
  // 银坑洞：蛮王的洞
  out.push(at(58, 828, 1.05, cave()));
  // 长安：两重城楼
  out.push(at(366, 310, 1, city(2, blocks.wei.deep)));
  // 潼关：两山夹一关
  out.push(at(482, 296, 0.9, pass(blocks.wei.deep)));
  // 洛阳：帝都
  out.push(at(646, 322, 1.05, city(3, blocks.wei.deep)));
  // 虎牢关：关前一杆戟
  out.push(at(770, 314, 0.85, pass(blocks.wei.deep) + ink("M34,2 V-34 M34,-30 q8,-2 6,-10 M34,-28 q-6,-2 -5,-9", 1.3)));
  // 官渡：乌巢的粮囤起火
  out.push(at(900, 214, 0.95, [-10, 4].map((x) => shape(`M${x - 6},0 V-8 H${x + 6} V0 Z`, PAPER, 1) + shape(`M${x - 7},-8 Q${x},-17 ${x + 7},-8 Z`, "#c9ac6a", 1)).join("") + at(-3, -15, 0.75, flames(3, 8, 15))));
  // 铜雀台：高台上的殿，台顶一只铜雀
  out.push(at(820, 148, 1, shape("M-20,0 L-15,-18 H15 L20,0 Z") + ink("M-17,-9 H17 M-6,0 V-9 M6,0 V-9", 0.8) + at(0, -18, 0.7, hall(28)) + ink("M-4,-33 q4,-6 8,0 M0,-33 v3", 1.2)));
  // 桃园：花开正盛
  out.push(at(878, 70, 1, blossom(-12) + blossom(8)));
  // 徐州
  out.push(at(1092, 246, 0.95, city(2, blocks.wei.deep)));
  // 白门楼：城楼下是水
  out.push(at(1158, 350, 0.9, shape("M-14,0 V-12 H14 V0 Z") + shape("M-4,0 V-6 Q0,-10 4,-6 V0 Z", INK, 0.8) + at(0, -12, 0.6, hall(30)) + at(0, 7, 0.9, waves(2, 16))));
  // 许昌：天子的旗
  out.push(at(812, 468, 0.95, city(2, "#d2a53a")));
  // 逍遥津：断桥
  out.push(at(1024, 488, 1, bridge(true) + at(0, 9, 0.8, waves(1, 20))));
  // 街亭：营扎在山上
  out.push(at(52, 246, 1, hill(24, 26) + tent(0, -26) + flag(8, -26, blocks.shu.deep, 14)));
  // 祁山：山下的连营
  out.push(at(150, 432, 0.8, camp(blocks.shu.deep, 3)));
  // 五丈原：高原上落下一颗星
  out.push(at(190, 396, 0.9, shape("M-22,0 L-16,-12 H16 L22,0 Z") + `<path d="M26,-34 l2.2,5 5.4,0.5 -4,3.6 1.2,5.3 -4.8,-2.8 -4.8,2.8 1.2,-5.3 -4,-3.6 5.4,-0.5 Z" fill="#e3b53a" stroke="${INK}" stroke-width="0.8"/>` + ink("M22,-38 l-10,-10 M28,-40 l-7,-11", 0.8)));
  // 定军山：山顶一面旗
  out.push(at(118, 534, 0.9, hill(22, 28) + ink("M0,-28 V-44", 1) + shape("M0,-44 H11 L8,-40 L11,-36 H0 Z", blocks.shu.deep, 0.8)));
  // 剑阁：两崖之间的关
  out.push(at(62, 628, 0.95, pass(blocks.shu.deep)));
  // 落凤坡：山坡上射下来的箭
  out.push(at(44, 704, 0.85, shape("M-24,0 L20,-24 L24,0 Z") + [[-6, -30], [4, -34], [14, -38]].map(([x, y]) => ink(`M${x},${y} l-9,14 M${x - 9},${y + 14} l0.5,-4.5 M${x - 9},${y + 14} l4.2,-1.6`, 1)).join("")));
  // 成都：两重城楼
  out.push(at(172, 786, 1, city(3, blocks.shu.deep)));
  // 白帝城：山上的城，下临江水
  out.push(at(440, 576, 0.9, hill(26, 18) + at(0, -17, 0.6, city(1, blocks.shu.deep))));
  // 泸水：有毒的水
  out.push(at(384, 812, 1, waves(2, 16) + ink("M-10,-8 q-4,-6 0,-11 M0,-8 q-4,-6 0,-11 M10,-8 q-4,-6 0,-11", 0.8)));
  // 新野：小城起火
  out.push(at(664, 462, 0.85, city(1, INK) + at(2, -24, 0.7, flames(3, 9, 15))));
  // 隆中：松下的草庐
  out.push(at(482, 494, 1, hut(0, 0) + at(18, 0, 0.9, pine())));
  // 长坂坡：一座桥
  out.push(at(566, 600, 0.95, bridge()));
  // 麦城：孤城
  out.push(at(712, 604, 0.75, city(1, INK)));
  // 荆州城：城上的旗
  out.push(at(676, 716, 0.9, city(2, RED)));
  // 华容道：芦苇里的小路
  out.push(at(756, 704, 0.9, [-12, -4, 4, 12].map((x, i) => ink(`M${x},0 Q${x + 2},-10 ${x - 2 + i},-20 M${x - 2 + i},-20 q-4,2 -5,7 M${x - 1 + i},-14 q4,1 5,6`, 1)).join("")));
  // 夷陵：连营起火
  out.push(at(404, 802, 0.85, camp(blocks.shu.deep, 3) + at(-2, -16, 0.7, flames(4, 10, 15))));
  // 赤壁：火船
  out.push(at(812, 806, 1, junk(RED) + at(-4, -22, 0.7, flames(3, 8, 15)) + at(0, 9, 0.8, waves(1, 18))));
  // 柴桑：江上的船
  out.push(at(904, 838, 0.95, junk() + at(0, 9, 0.8, waves(1, 18))));
  // 濡须口：偃月形的坞
  out.push(at(1046, 556, 0.9, shape("M-18,0 Q-18,-20 0,-20 Q18,-20 18,0 H12 Q12,-13 0,-13 Q-12,-13 -12,0 Z") + at(0, 6, 0.8, waves(1, 18))));
  // 建业：石头城
  out.push(at(1146, 692, 0.85, shape("M-30,0 L-24,-9 H30 L36,0 Z", "#cfc8b8") + at(0, -9, 0.85, city(3, blocks.wu.deep))));
  return out.join("");
}

/** The face of the title, the three kingdoms' names and Jingzhou: what is written large is written with a brush. */
const BRUSH = "'Ma Shan Zheng','LXGW WenKai',serif";

function nameMarks() {
  return names
    .map((name) => {
      const tone = tones[name.tone];
      const dot = name.tone === "sight" ? `<rect x="${name.x - 10}" y="${name.y - name.size * 0.62}" width="4.4" height="4.4" fill="${tone.fill}" opacity="${tone.opacity}" transform="rotate(45 ${name.x - 7.8} ${name.y - name.size * 0.62 + 2.2})"/>` : "";
      return `${dot}<text x="${name.x}" y="${name.y}" font-size="${name.size}"${name.brush ? ` font-family="${BRUSH}"` : ""} fill="${tone.fill}" opacity="${tone.opacity}" transform="rotate(${name.rotate} ${name.x} ${name.y})">${name.text}</text>`;
    })
    .join("");
}

/** 魏、蜀、吴: each cut large in the darker pressing of its own block, with a line of who holds it. */
function realmNames() {
  return realmMarks
    .map((mark) => {
      const deep = blocks[mark.realm].deep;
      return `<text x="${mark.x}" y="${mark.y}" font-size="${mark.size}" font-family="${BRUSH}" text-anchor="middle" fill="${deep}" opacity="0.24">${mark.text}</text><text x="${mark.x}" y="${mark.y + 22}" font-size="14" letter-spacing="2" text-anchor="middle" fill="${deep}" opacity="0.6">${mark.sub}</text>`;
    })
    .join("");
}

/**
 * The title, with no frame and no emblem: the name written with a brush (Ma Shan Zheng, the face of the
 * name seals on the tickets), and the four characters of the subtitle cut in a red seal beside it.
 */
function titleMark() {
  return `<g transform="translate(378 112)" font-family="${BRUSH}">
    <text x="0" y="0" font-size="56" letter-spacing="6" fill="${INK}" opacity="0.86">${sheetTitle}</text>
    <g transform="translate(258 -50)"><rect width="24" height="68" fill="${RED}" opacity="0.88"/>${[...sheetSubtitle].map((character, index) => `<text x="12" y="${16 + index * 16}" font-size="15" text-anchor="middle" fill="${PAPER}">${character}</text>`).join("")}</g>
  </g>`;
}

export function basemapSvg() {
  const blockMarks = regions.map((region) => `<path d="${smoothPath(region.outline, true)}" fill="${blocks[region.realm].fill}"/>`).join("");
  // The paper gap that keeps two blocks apart, as on a print where each colour has its own block.
  const gaps = regions.map((region) => `<path d="${smoothPath(region.outline, true)}" fill="none" stroke="${PAPER}" stroke-width="7"/>`).join("");
  const riverMarks = rivers
    .map((river) => {
      const d = smoothPath(river.line);
      return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${river.width + 1.4}" stroke-linecap="round" opacity="0.16"/><path d="${d}" fill="none" stroke="${PAPER}" stroke-width="${river.width}" stroke-linecap="round"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH * SCALE}" height="${HEIGHT * SCALE}" font-family="'LXGW WenKai','Kaiti SC','STKaiti','KaiTi','Songti SC',serif">
  <defs>
    <style>@font-face { font-family: "LXGW WenKai"; src: url("data:font/woff2;base64,${readFileSync(fontPath).toString("base64")}") format("woff2"); } @font-face { font-family: "Ma Shan Zheng"; src: url("data:font/woff2;base64,${readFileSync(brushFontPath).toString("base64")}") format("woff2"); }</style>
    <filter id="press" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="7" result="grain"/>
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0.96  0 0 0 0 0.93  0 0 0 0 0.85  0 0 0 0.62 -0.2" result="speck"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="speck"/></feMerge>
    </filter>
    <pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><path d="M0,3 H6" stroke="${INK}" stroke-width="0.5" opacity="0.035"/></pattern>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${PAPER}"/>
  <g filter="url(#press)">
    ${blockMarks}
    ${gaps}
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#grain)"/>
    <g opacity="${UNDERPRINT}">${peaks()}${woods()}</g>
    ${realmNames()}
  </g>
  ${riverMarks}
  <g opacity="${UNDERPRINT + 0.1}">${scenes()}</g>
  ${nameMarks()}
  ${titleMark()}
  <path fill-rule="evenodd" d="M0,0 H${WIDTH} V${HEIGHT} H0 Z M14,14 V${HEIGHT - 14} H${WIDTH - 14} V14 Z" fill="${PAPER}"/>
  <rect x="14" y="14" width="${WIDTH - 28}" height="${HEIGHT - 28}" fill="none" stroke="${INK}" stroke-width="3"/>
  <rect x="20" y="20" width="${WIDTH - 40}" height="${HEIGHT - 40}" fill="none" stroke="${INK}" stroke-width="0.8"/>
</svg>`;
}

/** The routes, stations and name boxes of the map, drawn over the sheet for a look by eye. */
async function boardOverlay() {
  const data = await import(path.join(rootDir, "packages/game-data/dist/index.js"));
  const map = data.getHudsonHustleMapByConfigId("sanguo");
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
  await renderSheet({
    rootDir,
    svg,
    width: WIDTH * SCALE,
    height: HEIGHT * SCALE,
    name: "sanguo",
    outPath: outPath,
    previewPath: previewIndex === -1 ? undefined : process.argv[previewIndex + 1]
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
