// Draws the Three Kingdoms basemap as a three-colour woodblock print: flat blocks of colour for Wei
// (blue), Shu (green) and Wu (red) pressed on paper, the rivers left as bare paper between them, and
// every picture cut in one dark ink line. It is meant to look unlike the other sheets, which are all
// warm paper with painted hills.
//   pnpm --filter @hudson-hustle/game-data build
//   node scripts/config/sanguo-basemap.mjs                   writes apps/web/public/basemaps/sanguo-v1.webp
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
const outPath = path.join(rootDir, "apps/web/public/basemaps/sanguo-v1.webp");
/** The names on the sheet are set in LXGW WenKai, from the subset the app serves (see sanguo-font-subset.mjs). */
const fontPath = path.join(rootDir, "apps/web/public/fonts/lxgw-wenkai-sanguo-medium.woff2");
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
const INK = "#33291f";
// One block of colour per kingdom, and a darker pressing of the same colour for what is printed on it.
const blocks = {
  wei: { fill: "#b7cde2", deep: "#5f86ad" },
  shu: { fill: "#bcd9b1", deep: "#5d9460" },
  wu: { fill: "#f0bcab", deep: "#c2604a" },
  outside: { fill: "#d8d2c3", deep: "#8a8375" }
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
  { realm: "shu", spread: 12, count: 34, line: [[40, 336], [150, 340], [260, 334], [360, 330], [450, 338]] }, // 秦岭
  { realm: "shu", spread: 20, count: 26, line: [[60, 470], [110, 520], [70, 580], [70, 660]] }, // 蜀道西侧
  { realm: "shu", spread: 16, count: 18, line: [[250, 560], [300, 600], [300, 660]] }, // 巴山
  { realm: "shu", spread: 14, count: 16, line: [[420, 560], [432, 620], [440, 680]] }, // 巫山
  { realm: "wei", spread: 16, count: 20, line: [[650, 60], [640, 110], [650, 160]] }, // 太行
  { realm: "wei", spread: 14, count: 14, line: [[830, 470], [870, 500]] }, // 大别山北麓
  { realm: "outside", spread: 18, count: 16, line: [[1060, 40], [1150, 56], [1180, 130]] }, // 白狼山
  { realm: "outside", spread: 16, count: 14, line: [[30, 40], [60, 150], [160, 40]] }, // 祁连
  { realm: "outside", spread: 14, count: 20, line: [[30, 880], [200, 884], [520, 890], [760, 888]] }, // 南荒
  { realm: "wu", spread: 16, count: 16, line: [[880, 850], [1000, 860], [1120, 820], [1170, 730]] } // 江南丘陵
];

// Names written on the sheet. Kept clear of routes and station names; `--preview` shows any that are not.
export const sheetTitle = "三国演义";
export const sheetSubtitle = "三分天下";
/** The two characters cut in the seal beside the title. */
export const sealText = "鼎立";
/** The kingdom names, each printed large in its own colour. */
export const realmMarks = [
  { text: "魏", realm: "wei", x: 936, y: 374, size: 132, sub: "曹氏 · 据中原" },
  { text: "蜀", realm: "shu", x: 300, y: 566, size: 128, sub: "刘氏 · 据西川" },
  { text: "吴", realm: "wu", x: 1092, y: 838, size: 124, sub: "孙氏 · 据江东" }
];
export const names = [
  { text: "荆 州", x: 612, y: 566, size: 30, rotate: 0, tone: "jing" },
  { text: "三家必争", x: 616, y: 586, size: 12, rotate: 0, tone: "jing" },
  { text: "西 凉", x: 28, y: 60, size: 17, rotate: 0, tone: "outside" },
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
  jing: { fill: "#6a5c48", opacity: 0.55 },
  outside: { fill: blocks.outside.deep, opacity: 0.95 },
  water: { fill: "#5f7f93", opacity: 0.9 },
  sight: { fill: INK, opacity: 0.6 }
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

/** Hills as a woodcut has them: a triangle of the block's darker colour, its lit side left paler. */
function peaks() {
  const all = [];
  for (const range of ranges) {
    for (let i = 0; i < range.count; i += 1) {
      const [x, y] = pointOnLine(range.line, random());
      const offset = (random() + random() - 1) * range.spread;
      all.push({ x: x + offset * 0.8, y: y + offset, size: 7 + random() * 7, realm: range.realm });
    }
  }
  return all
    .sort((a, b) => a.y - b.y)
    .map(({ x, y, size, realm }) => {
      const top = `${x.toFixed(1)},${(y - size).toFixed(1)}`;
      const left = `${(x - size * 0.9).toFixed(1)},${(y + size * 0.5).toFixed(1)}`;
      const right = `${(x + size * 0.9).toFixed(1)},${(y + size * 0.5).toFixed(1)}`;
      const foot = `${(x + size * 0.15).toFixed(1)},${(y + size * 0.5).toFixed(1)}`;
      return `<path d="M${left} L${top} L${right} Z" fill="${blocks[realm].deep}" opacity="0.5"/><path d="M${left} L${top} L${foot} Z" fill="${PAPER}" opacity="0.45"/>`;
    })
    .join("");
}

// The pictures. Each is drawn around 0,0 at a size of about 40 units and placed with `at`. One ink
// line, paper inside, and at most one spot of colour.
const RED = "#c2452f";

/** A hall with a hipped roof on a wall of the given width. */
function hall(width, roof = INK) {
  const w = width / 2;
  return shape(`M${-w + 3},0 H${w - 3} V-8 H${-w + 3} Z`) + shape(`M${-w - 3},-8 L${-w + 4},-16 H${w - 4} L${w + 3},-8 Z`, roof);
}

/** A walled city seen from outside: battlements, a gate, one or two gate towers, and a banner. */
function city(towers = 1, banner = null) {
  let out = shape("M-22,0 V-9 H-18 V-12 H-14 V-9 H-10 V-12 H-6 V-9 H6 V-12 H10 V-9 H14 V-12 H18 V-9 H22 V0 Z");
  out += shape("M-4,0 V-5 Q0,-9 4,-5 V0 Z", INK, 0.8);
  out += at(0, -11, 0.62, hall(26));
  if (towers > 1) out += at(0, -21, 0.44, hall(22));
  if (banner) out += ink("M17,-12 V-28", 1) + shape("M17,-28 H27 L24,-24 L27,-20 H17 Z", banner, 0.8);
  return out;
}

/** A pass: a gate tower shut between two cliffs. */
const pass = () =>
  shape("M-26,0 L-20,-26 L-12,-14 L-9,0 Z", PAPER) +
  shape("M26,0 L21,-30 L13,-16 L9,0 Z", PAPER) +
  shape("M-10,0 V-11 H10 V0 Z") +
  shape("M-3,0 V-5 Q0,-8 3,-5 V0 Z", INK, 0.8) +
  at(0, -11, 0.5, hall(26));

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
const tent = (x = 0, y = 0) => shape(`M${x - 8},${y} L${x},${y - 12} L${x + 8},${y} Z`) + ink(`M${x},${y - 12} V${y - 16} M${x},${y} V${y - 5}`, 0.9);

/** A hill in outline, of the given half-width and height. */
const hill = (w, h) => shape(`M${-w},0 Q${-w * 0.4},${-h * 0.4} 0,${-h} Q${w * 0.5},${-h * 0.4} ${w},0 Z`) + ink(`M0,${-h} Q${w * 0.2},${-h * 0.5} ${w * 0.1},0`, 0.8);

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
  out.push(at(160, 84, 1, tent(-10, 0) + tent(8, 3) + ink("M22,3 V-22", 1) + shape("M22,-22 H33 L30,-18 L33,-14 H22 Z", blocks.outside.deep, 0.8)));
  // 白狼山：风沙里的山
  out.push(at(1150, 62, 0.8, hill(18, 24) + at(16, 0, 0.7, hill(16, 22)) + ink("M-30,-18 q6,-4 12,0 M-34,-10 q6,-4 12,0", 0.9)));
  // 银坑洞：蛮王的洞
  out.push(at(58, 828, 1.05, cave()));
  // 长安：两重城楼
  out.push(at(362, 304, 0.9, city(2)));
  // 潼关：两山夹一关
  out.push(at(512, 166, 0.85, pass()));
  // 洛阳：帝都
  out.push(at(650, 312, 0.9, city(2, blocks.wei.deep)));
  // 虎牢关：关前一杆戟
  out.push(at(770, 314, 0.8, pass() + ink("M34,2 V-34 M34,-30 q8,-2 6,-10 M34,-28 q-6,-2 -5,-9", 1.3)));
  // 官渡：乌巢的粮囤起火
  out.push(at(900, 214, 0.95, [-10, 4].map((x) => shape(`M${x - 6},0 V-8 H${x + 6} V0 Z`, PAPER, 1) + shape(`M${x - 7},-8 Q${x},-17 ${x + 7},-8 Z`, "#c9ac6a", 1)).join("") + at(-3, -15, 0.75, flames(3, 8, 15))));
  // 铜雀台：高台上的殿，台顶一只铜雀
  out.push(at(820, 148, 1, shape("M-20,0 L-15,-18 H15 L20,0 Z") + ink("M-17,-9 H17 M-6,0 V-9 M6,0 V-9", 0.8) + at(0, -18, 0.7, hall(28)) + ink("M-4,-33 q4,-6 8,0 M0,-33 v3", 1.2)));
  // 桃园：花开正盛
  out.push(at(878, 70, 1, blossom(-12) + blossom(8)));
  // 徐州
  out.push(at(1084, 244, 0.9, city(1)));
  // 白门楼：城楼下是水
  out.push(at(1158, 350, 0.9, shape("M-14,0 V-12 H14 V0 Z") + shape("M-4,0 V-6 Q0,-10 4,-6 V0 Z", INK, 0.8) + at(0, -12, 0.6, hall(30)) + at(0, 7, 0.9, waves(2, 16))));
  // 许昌：天子的旗
  out.push(at(726, 438, 0.95, city(1, "#d2a53a")));
  // 逍遥津：断桥
  out.push(at(1024, 488, 1, bridge(true) + at(0, 9, 0.8, waves(1, 20))));
  // 街亭：营扎在山上
  out.push(at(52, 244, 1, hill(22, 24) + tent(0, -24)));
  // 祁山：山下的连营
  out.push(at(30, 458, 0.8, hill(16, 20) + tent(22, 2) + tent(36, 4)));
  // 五丈原：高原上落下一颗星
  out.push(at(190, 396, 0.9, shape("M-22,0 L-16,-12 H16 L22,0 Z") + `<path d="M26,-34 l2.2,5 5.4,0.5 -4,3.6 1.2,5.3 -4.8,-2.8 -4.8,2.8 1.2,-5.3 -4,-3.6 5.4,-0.5 Z" fill="#e3b53a" stroke="${INK}" stroke-width="0.8"/>` + ink("M22,-38 l-10,-10 M28,-40 l-7,-11", 0.8)));
  // 定军山：山顶一面旗
  out.push(at(118, 534, 0.9, hill(22, 28) + ink("M0,-28 V-44", 1) + shape("M0,-44 H11 L8,-40 L11,-36 H0 Z", blocks.shu.deep, 0.8)));
  // 剑阁：两崖之间的关
  out.push(at(64, 624, 0.9, pass()));
  // 落凤坡：山坡上射下来的箭
  out.push(at(44, 704, 0.85, shape("M-24,0 L20,-24 L24,0 Z") + [[-6, -30], [4, -34], [14, -38]].map(([x, y]) => ink(`M${x},${y} l-9,14 M${x - 9},${y + 14} l0.5,-4.5 M${x - 9},${y + 14} l4.2,-1.6`, 1)).join("")));
  // 成都：两重城楼
  out.push(at(176, 782, 0.9, city(2, blocks.shu.deep)));
  // 白帝城：山上的城，下临江水
  out.push(at(440, 600, 0.85, hill(24, 16) + at(0, -15, 0.62, city(1))));
  // 泸水：有毒的水
  out.push(at(384, 812, 1, waves(2, 16) + ink("M-10,-8 q-4,-6 0,-11 M0,-8 q-4,-6 0,-11 M10,-8 q-4,-6 0,-11", 0.8)));
  // 新野：小城起火
  out.push(at(660, 456, 0.8, city(1) + at(0, -20, 0.7, flames(3, 9, 15))));
  // 隆中：松下的草庐
  out.push(at(482, 494, 1, hut(0, 0) + at(18, 0, 0.9, pine())));
  // 长坂坡：一座桥
  out.push(at(566, 600, 0.95, bridge()));
  // 麦城：孤城
  out.push(at(706, 600, 0.72, city(1)));
  // 荆州城：城上的旗
  out.push(at(672, 714, 0.85, city(1, RED)));
  // 华容道：芦苇里的小路
  out.push(at(756, 704, 0.9, [-12, -4, 4, 12].map((x, i) => ink(`M${x},0 Q${x + 2},-10 ${x - 2 + i},-20 M${x - 2 + i},-20 q-4,2 -5,7 M${x - 1 + i},-14 q4,1 5,6`, 1)).join("")));
  // 夷陵：连营起火
  out.push(at(404, 800, 0.9, tent(-16, 0) + tent(0, 0) + tent(16, 0) + at(0, -15, 0.7, flames(4, 10, 15))));
  // 赤壁：火船
  out.push(at(812, 806, 1, junk(RED) + at(-4, -22, 0.7, flames(3, 8, 15)) + at(0, 9, 0.8, waves(1, 18))));
  // 柴桑：江上的船
  out.push(at(904, 838, 0.95, junk() + at(0, 9, 0.8, waves(1, 18))));
  // 濡须口：偃月形的坞
  out.push(at(1046, 556, 0.9, shape("M-18,0 Q-18,-20 0,-20 Q18,-20 18,0 H12 Q12,-13 0,-13 Q-12,-13 -12,0 Z") + at(0, 6, 0.8, waves(1, 18))));
  // 建业：石头城
  out.push(at(1162, 676, 0.9, shape("M-24,0 L-18,-10 H18 L24,0 Z", "#cfc8b8") + at(0, -10, 0.78, city(2, blocks.wu.deep))));
  return out.join("");
}

function nameMarks() {
  return names
    .map((name) => {
      const tone = tones[name.tone];
      const dot = name.tone === "sight" ? `<rect x="${name.x - 10}" y="${name.y - name.size * 0.62}" width="4.4" height="4.4" fill="${tone.fill}" opacity="${tone.opacity}" transform="rotate(45 ${name.x - 7.8} ${name.y - name.size * 0.62 + 2.2})"/>` : "";
      return `${dot}<text x="${name.x}" y="${name.y}" font-size="${name.size}" fill="${tone.fill}" opacity="${tone.opacity}" transform="rotate(${name.rotate} ${name.x} ${name.y})">${name.text}</text>`;
    })
    .join("");
}

/** 魏、蜀、吴: each cut large in the darker pressing of its own block, with a line of who holds it. */
function realmNames() {
  return realmMarks
    .map((mark) => {
      const deep = blocks[mark.realm].deep;
      return `<text x="${mark.x}" y="${mark.y}" font-size="${mark.size}" text-anchor="middle" fill="${deep}" opacity="0.42">${mark.text}</text><text x="${mark.x}" y="${mark.y + 22}" font-size="14" letter-spacing="2" text-anchor="middle" fill="${deep}" opacity="0.9">${mark.sub}</text>`;
    })
    .join("");
}

export function basemapSvg() {
  const blockMarks = regions.map((region) => `<path d="${smoothPath(region.outline, true)}" fill="${blocks[region.realm].fill}"/>`).join("");
  // The paper gap that keeps two blocks apart, as on a print where each colour has its own block.
  const gaps = regions.map((region) => `<path d="${smoothPath(region.outline, true)}" fill="none" stroke="${PAPER}" stroke-width="7"/>`).join("");
  const riverMarks = rivers
    .map((river) => {
      const d = smoothPath(river.line);
      return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${river.width + 2.2}" stroke-linecap="round" opacity="0.5"/><path d="${d}" fill="none" stroke="${PAPER}" stroke-width="${river.width}" stroke-linecap="round"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH * SCALE}" height="${HEIGHT * SCALE}" font-family="'LXGW WenKai','Kaiti SC','STKaiti','KaiTi','Songti SC',serif">
  <defs>
    <style>@font-face { font-family: "LXGW WenKai"; src: url("data:font/woff2;base64,${readFileSync(fontPath).toString("base64")}") format("woff2"); }</style>
    <filter id="press" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="7" result="grain"/>
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0.96  0 0 0 0 0.93  0 0 0 0 0.85  0 0 0 0.62 -0.2" result="speck"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="speck"/></feMerge>
    </filter>
    <pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><path d="M0,3 H6" stroke="${INK}" stroke-width="0.5" opacity="0.07"/></pattern>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${PAPER}"/>
  <g filter="url(#press)">
    ${blockMarks}
    ${gaps}
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#grain)"/>
    ${peaks()}
    ${realmNames()}
  </g>
  ${riverMarks}
  ${scenes()}
  ${nameMarks()}
  <g transform="translate(452 42)">
    <rect width="168" height="74" fill="${PAPER}"/>
    <rect x="1" y="1" width="166" height="72" fill="none" stroke="${INK}" stroke-width="2"/>
    <rect x="5" y="5" width="158" height="64" fill="none" stroke="${INK}" stroke-width="0.7"/>
    <text x="14" y="40" font-size="26" letter-spacing="2" fill="${INK}">${sheetTitle}</text>
    <text x="15" y="60" font-size="13" letter-spacing="5" fill="${INK}" opacity="0.75">${sheetSubtitle}</text>
    <rect x="126" y="14" width="30" height="46" fill="${RED}"/>
    <text x="141" y="34" font-size="15" text-anchor="middle" fill="${PAPER}">${sealText[0]}</text>
    <text x="141" y="53" font-size="15" text-anchor="middle" fill="${PAPER}">${sealText[1]}</text>
  </g>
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
