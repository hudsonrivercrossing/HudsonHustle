// Draft board sketches for the Silk Road research. Not part of the repo's build.
// Stations are placed from longitude/latitude with a linear scale per axis plus hand nudges.
// A route's length in spaces is the largest count whose spaces stay >= 26 units long under the
// same formula board-geometry.ts uses (straight path, no curvature).
import { writeFileSync } from "node:fs";

const W = 1200, H = 900;
const TARGET_SPACE = 26, MIN_SPACE = 22;

function spaceLength(total, n) {
  const endClearance = Math.min(38, Math.max(24, total * 0.14));
  const usable = Math.max(36, total - endClearance * 2);
  const gap = Math.max(16, Math.min(22, usable / Math.max(4, n * 2.4)));
  return { len: (usable - gap * (n - 1)) / n, gap, endClearance };
}
function autoLength(total) {
  let best = 0;
  for (let n = 1; n <= 6; n++) if (spaceLength(total, n).len >= TARGET_SPACE) best = n;
  return best;
}

// name: [lon, lat, dx, dy, labelSide]
const B = {
  title: "方案 B · 长安 → 木鹿",
  box: { lon: [61.0, 109.6], lat: [33.2, 44.8], pad: [70, 60, 70, 70] },
  stations: {
    长安: [108.9, 34.3, 0, 10], 原州: [106.3, 36.0, 10, -6], 兰州: [103.8, 36.1, 10, 40], 灵州: [106.3, 38.0, 24, -50],
    凉州: [102.6, 37.9, -6, -30], 甘州: [100.5, 38.9, -46, -62], 沙州: [94.7, 40.1, -6, -10], 鄯州: [101.8, 36.6, -30, 50],
    伏俟城: [99.5, 37.0, -64, 14], 伊州: [93.5, 42.8, 6, 6], 西州: [89.2, 42.9, -4, 30], 庭州: [89.2, 44.0, -4, -20],
    焉耆: [86.6, 42.0, -24, 46], 龟兹: [83.0, 41.7, -20, 36], 拨换: [80.3, 41.2, -40, 30], 疏勒: [76.0, 39.5, -20, 0],
    石城镇: [88.2, 39.0, 0, 40], 于阗: [79.9, 37.1, 0, 30], 葱岭守捉: [75.2, 37.8, -40, 60], 碎叶: [75.2, 42.8, 30, 10],
    怛逻斯: [71.4, 42.9, 0, -10], 石国: [69.3, 41.3, -40, 0], 拔汗那: [71.5, 40.9, 40, 40], 康国: [67.0, 39.7, -30, 30],
    安国: [64.4, 39.8, -60, 10], 木鹿: [61.8, 37.7, -10, 60], 缚喝: [66.9, 36.8, 0, 60], 迦毕试: [69.3, 35.0, 10, 50],
    犍陀罗: [71.6, 34.0, 44, 44], 个失蜜: [74.8, 34.1, 70, 10],
  },
  // [from, to, type]  n = normal, f = 流沙 (ferry), t = 雪岭 (tunnel)
  routes: [
    ["长安", "原州", "n"], ["原州", "凉州", "n"], ["长安", "兰州", "n"], ["兰州", "凉州", "n"], ["长安", "灵州", "n"],
    ["灵州", "凉州", "n"], ["凉州", "甘州", "n"], ["甘州", "沙州", "n"], ["兰州", "鄯州", "n"], ["鄯州", "伏俟城", "t"],
    ["伏俟城", "甘州", "t"], ["伏俟城", "石城镇", "f"], ["灵州", "伊州", "f"], ["沙州", "伊州", "f"], ["沙州", "西州", "f"],
    ["沙州", "石城镇", "f"], ["伊州", "西州", "n"], ["伊州", "庭州", "n"], ["西州", "庭州", "t"], ["西州", "焉耆", "n"],
    ["焉耆", "龟兹", "n"], ["龟兹", "拨换", "n"], ["拨换", "疏勒", "n"], ["拨换", "于阗", "f"], ["石城镇", "于阗", "f"],
    ["于阗", "疏勒", "n"], ["疏勒", "葱岭守捉", "t"], ["于阗", "葱岭守捉", "n"], ["庭州", "碎叶", "n"], ["拨换", "碎叶", "t"],
    ["碎叶", "怛逻斯", "n"], ["怛逻斯", "石国", "n"], ["石国", "康国", "n"], ["石国", "拔汗那", "n"], ["疏勒", "拔汗那", "t"],
    ["拔汗那", "康国", "n"], ["葱岭守捉", "缚喝", "t"], ["葱岭守捉", "个失蜜", "t"], ["康国", "缚喝", "t"], ["康国", "安国", "n"],
    ["安国", "木鹿", "f"], ["缚喝", "木鹿", "n"], ["缚喝", "迦毕试", "t"], ["迦毕试", "犍陀罗", "n"], ["犍陀罗", "个失蜜", "n"],
    ["焉耆", "石城镇", "f"],
  ],
  east: "长安", west: ["木鹿", "犍陀罗", "怛逻斯"],
  notes: [[84, 39.0, "塔克拉玛干"], [91.2, 41.6, "莫贺延碛"], [96.5, 37.6, "祁连山"], [84, 43.2, "天山"], [73.6, 38.6, "葱岭"], [67.6, 35.2, "大雪山"], [62.6, 39.2, "卡拉库姆"], [81, 36.2, "昆仑山"], [99.6, 36.2, "青海"], [90.6, 40.3, "楼兰故城"]],
  edge: [[61.1, 36.2, "← 往波斯、大食、拂菻"], [74.4, 33.5, "往天竺 ↓"], [70.5, 43.9, "往可萨、草原 ←"]],
};

const C = {
  title: "方案 C · 长安 → 地中海",
  box: { lon: [28.0, 109.8], lat: [28.6, 47.2], pad: [70, 60, 90, 80] },
  stations: {
    长安: [108.9, 34.3, 0, 0], 兰州: [103.8, 36.1, 0, 0], 凉州: [102.6, 37.9, -10, -10], 沙州: [94.7, 40.1, 0, 0],
    鄯州: [101.8, 36.6, -44, 24], 伊州: [93.5, 42.8, 22, 0], 西州: [89.2, 42.9, -12, 0], 庭州: [89.2, 44.0, 0, -44],
    龟兹: [83.0, 41.7, 0, 0], 疏勒: [76.0, 39.5, 0, 0], 石城镇: [88.2, 39.0, 0, 0], 于阗: [79.9, 37.1, 0, 0],
    碎叶: [75.2, 42.8, 0, 0], 石国: [69.3, 41.3, 0, 0], 康国: [67.0, 39.7, 0, 0], 安国: [64.4, 39.8, -42, 0],
    缚喝: [66.9, 36.8, 0, 0], 犍陀罗: [71.6, 34.0, 0, 20], 木鹿: [61.8, 37.7, -30, 10], 火寻: [60.6, 41.5, -30, 0],
    赫拉特: [62.2, 34.3, -20, 20], 尼沙普尔: [58.8, 36.2, -40, 0], 赖伊: [51.4, 35.6, -20, 0], 哈马丹: [48.5, 34.8, -34, 22],
    亚俱罗: [44.4, 32.0, 0, 0], 末罗: [47.8, 30.5, 0, -10], 法尔斯: [52.9, 29.9, 0, -6], 摩苏尔: [43.1, 36.3, 0, 0],
    苫国: [36.3, 33.5, 0, 0], 安条克: [36.2, 36.2, 0, 0], 拂菻: [29.0, 41.0, 20, 0], 可萨: [48.0, 46.3, 0, 0],
    特拉布宗: [39.7, 41.0, 0, 0], 德温: [44.6, 40.0, 0, 0],
  },
  routes: [
    ["长安", "兰州", "n"], ["兰州", "凉州", "n"], ["长安", "凉州", "n"], ["兰州", "鄯州", "n"], ["鄯州", "石城镇", "f"],
    ["凉州", "沙州", "n"], ["凉州", "伊州", "f"], ["沙州", "伊州", "f"], ["沙州", "西州", "f"], ["沙州", "石城镇", "f"],
    ["伊州", "西州", "n"], ["伊州", "庭州", "n"], ["西州", "庭州", "t"], ["西州", "龟兹", "n"], ["龟兹", "疏勒", "n"],
    ["龟兹", "于阗", "f"], ["龟兹", "碎叶", "t"], ["石城镇", "于阗", "f"], ["于阗", "疏勒", "n"], ["庭州", "碎叶", "n"],
    ["碎叶", "石国", "n"], ["石国", "康国", "n"], ["疏勒", "康国", "t"], ["疏勒", "缚喝", "t"], ["于阗", "犍陀罗", "t"],
    ["康国", "安国", "n"], ["康国", "缚喝", "t"], ["缚喝", "犍陀罗", "t"], ["缚喝", "木鹿", "n"], ["缚喝", "赫拉特", "n"],
    ["安国", "木鹿", "f"], ["安国", "火寻", "n"], ["火寻", "可萨", "f"], ["木鹿", "尼沙普尔", "n"], ["赫拉特", "尼沙普尔", "n"],
    ["赫拉特", "法尔斯", "f"], ["尼沙普尔", "赖伊", "n"], ["赖伊", "哈马丹", "n"], ["赖伊", "德温", "n"], ["哈马丹", "亚俱罗", "t"],
    ["哈马丹", "摩苏尔", "t"], ["亚俱罗", "末罗", "n"], ["末罗", "法尔斯", "n"], ["法尔斯", "赖伊", "n"], ["亚俱罗", "摩苏尔", "n"],
    ["亚俱罗", "苫国", "f"], ["摩苏尔", "安条克", "n"], ["苫国", "安条克", "n"], ["安条克", "拂菻", "n"], ["德温", "特拉布宗", "t"],
    ["特拉布宗", "拂菻", "f"], ["可萨", "特拉布宗", "t"], ["德温", "摩苏尔", "n"], ["火寻", "尼沙普尔", "f"],
  ],
  east: "长安", west: ["拂菻", "安条克", "苫国"],
  notes: [[84, 39.2, "塔克拉玛干"], [73.2, 38.6, "葱岭"], [84, 43.6, "天山"], [56.5, 33.6, "卡维尔沙漠"], [40.4, 32.2, "叙利亚沙漠"], [44, 43.4, "高加索"], [51, 41.6, "里海"], [34.5, 42.6, "黑海"], [50.4, 29.0, "波斯湾"], [31.5, 35.0, "地中海"], [97.5, 38.6, "祁连山"]],
  edge: [[72.6, 32.6, "往天竺 ↓"]],
};


// True-scale sketches: one scale for both axes at the middle latitude, times ky for the vertical.
const BP = {
  title: "西域加宽版 · 长安 → 木鹿，北到突厥牙帐，南到泥婆罗",
  box: { lon: [60.5, 110.5], lat: [25.8, 48.6], pad: [70, 50, 70, 70], uniform: true, ky: 1.35 },
  stations: {
    长安: [108.9, 34.3, 0, 0], 原州: [106.3, 36.0, 14, -8], 兰州: [103.8, 36.1, 8, 26], 灵州: [106.3, 38.0, 20, -30],
    凉州: [102.6, 37.9, 0, -22], 甘州: [100.5, 38.9, -34, -34], 沙州: [94.7, 40.1, 0, 0], 鄯州: [101.8, 36.6, -44, 44],
    伏俟城: [99.5, 37.0, -70, 0], 居延: [101.1, 42.0, 0, -30], 突厥牙帐: [102.8, 47.4, 0, 0], 伊州: [93.5, 42.8, 16, -8],
    西州: [89.2, 42.9, -14, 22], 庭州: [89.2, 44.0, -14, -44], 焉耆: [86.6, 42.0, -30, 30], 龟兹: [83.0, 41.7, -30, 14],
    拨换: [80.3, 41.2, -40, 10], 疏勒: [76.0, 39.5, -10, 0], 石城镇: [88.2, 39.0, 0, 20], 于阗: [79.9, 37.1, 10, 30],
    葱岭守捉: [75.2, 37.8, -10, 50], 碎叶: [75.2, 42.8, 10, -10], 怛逻斯: [71.4, 42.9, -10, -20], 石国: [69.3, 41.3, -30, 0],
    拔汗那: [71.5, 40.9, 30, 30], 康国: [67.0, 39.7, -24, 20], 安国: [64.4, 39.8, -50, 0], 木鹿: [61.8, 37.7, -10, 30],
    缚喝: [66.9, 36.8, 0, 40], 迦毕试: [69.3, 35.0, 0, 50], 犍陀罗: [71.6, 34.0, 30, 70], 个失蜜: [74.8, 34.1, 60, 40],
    逻些: [91.1, 29.65, 0, 0], 泥婆罗: [85.3, 27.7, 0, 10], 曲女城: [79.9, 27.1, -10, 20],
  },
  routes: [
    ["长安", "原州", "n"], ["原州", "凉州", "n"], ["长安", "兰州", "n"], ["兰州", "凉州", "n"], ["长安", "灵州", "n"],
    ["灵州", "凉州", "n"], ["凉州", "甘州", "n"], ["甘州", "沙州", "n"], ["兰州", "鄯州", "n"], ["鄯州", "伏俟城", "t"],
    ["伏俟城", "甘州", "t"], ["伏俟城", "石城镇", "f"], ["灵州", "居延", "f"], ["甘州", "居延", "n"], ["居延", "伊州", "f"],
    ["居延", "突厥牙帐", "f"], ["灵州", "突厥牙帐", "f"], ["突厥牙帐", "庭州", "n"], ["沙州", "伊州", "f"], ["沙州", "西州", "f"],
    ["沙州", "石城镇", "f"], ["伊州", "西州", "n"], ["伊州", "庭州", "n"], ["西州", "庭州", "t"], ["西州", "焉耆", "n"],
    ["焉耆", "龟兹", "n"], ["龟兹", "拨换", "n"], ["拨换", "疏勒", "n"], ["拨换", "于阗", "f"], ["石城镇", "于阗", "f"],
    ["于阗", "疏勒", "n"], ["疏勒", "葱岭守捉", "t"], ["于阗", "葱岭守捉", "n"], ["庭州", "碎叶", "n"], ["拨换", "碎叶", "t"],
    ["碎叶", "怛逻斯", "n"], ["怛逻斯", "石国", "n"], ["石国", "康国", "n"], ["石国", "拔汗那", "n"], ["疏勒", "拔汗那", "t"],
    ["拔汗那", "康国", "n"], ["葱岭守捉", "缚喝", "t"], ["葱岭守捉", "个失蜜", "t"], ["康国", "缚喝", "t"], ["康国", "安国", "n"],
    ["安国", "木鹿", "f"], ["缚喝", "木鹿", "n"], ["缚喝", "迦毕试", "t"], ["迦毕试", "犍陀罗", "n"], ["犍陀罗", "个失蜜", "n"],
    ["焉耆", "石城镇", "f"], ["鄯州", "逻些", "t"], ["逻些", "泥婆罗", "t"], ["泥婆罗", "曲女城", "n"], ["曲女城", "个失蜜", "n"],
  ],
  east: "长安", west: ["木鹿", "犍陀罗", "怛逻斯"],
  notes: [[84, 39.2, "塔克拉玛干"], [96.5, 38.6, "祁连山"], [84.5, 43.4, "天山"], [73.4, 38.7, "葱岭"], [63.0, 39.0, "卡拉库姆"], [82, 35.6, "昆仑山"], [100.3, 36.2, "青海"], [90.4, 40.4, "楼兰故城"], [88, 33, "羌塘"], [84, 29.6, "喜马拉雅"], [97, 45, "大漠"], [77, 46, "夷播海"]],
  edge: [[60.8, 36.4, "← 往波斯、大食、拂菻"], [76, 26.2, "往天竺 ↓"], [67, 44.4, "← 往可萨"]],
};

const D = {
  title: "欧亚大环 · 陆路长安 → 拂菻，海路广州 → 波斯湾",
  box: { lon: [26.5, 117.5], lat: [-5.5, 49.5], pad: [60, 50, 60, 70], uniform: true, ky: 1 },
  stations: {
    长安: [108.9, 34.3, 0, 0], 凉州: [102.6, 37.9, 0, -10], 沙州: [94.7, 40.1, 0, 0], 西州: [89.2, 42.9, -6, -16],
    龟兹: [83.0, 41.7, -10, 4], 疏勒: [76.0, 39.5, 0, 0], 于阗: [79.9, 37.1, 26, 30], 碎叶: [75.2, 42.8, -6, -30],
    康国: [67.0, 39.7, -10, -10], 缚喝: [66.9, 36.8, 10, 34], 木鹿: [61.8, 37.7, -24, 10], 犍陀罗: [71.6, 34.0, 30, 50],
    火寻: [60.6, 41.5, -20, -30], 可萨: [48.0, 46.3, 0, 0], 赖伊: [51.4, 35.6, 0, 0], 亚俱罗: [44.4, 32.0, 0, 10],
    苫国: [36.3, 33.5, 0, 10], 拂菻: [29.0, 41.0, 0, 0], 逻些: [91.1, 29.65, 0, 0], 曲女城: [79.9, 27.1, 0, 10],
    广州: [113.3, 23.1, 0, 0], 交州: [105.8, 21.0, -10, 0], 占婆: [108.3, 15.9, 10, 30], 室利佛逝: [104.7, -3.0, 0, 0],
    羯荼: [100.4, 5.7, 0, 0], 师子国: [80.0, 7.5, 0, 0], 耽摩立底: [87.9, 22.3, 0, 0], 提䫻: [67.5, 24.8, 0, 0],
    末罗: [47.8, 30.5, 20, 40],
  },
  routes: [
    ["长安", "凉州", "n"], ["凉州", "沙州", "n"], ["沙州", "西州", "f"], ["沙州", "于阗", "f"], ["西州", "龟兹", "n"],
    ["龟兹", "疏勒", "n"], ["于阗", "疏勒", "n"], ["西州", "碎叶", "n"], ["龟兹", "碎叶", "t"], ["碎叶", "康国", "n"],
    ["疏勒", "康国", "t"], ["疏勒", "缚喝", "t"], ["于阗", "犍陀罗", "t"], ["康国", "缚喝", "t"], ["康国", "木鹿", "f"],
    ["缚喝", "木鹿", "n"], ["缚喝", "犍陀罗", "t"], ["康国", "火寻", "n"], ["碎叶", "火寻", "n"], ["火寻", "可萨", "f"],
    ["可萨", "拂菻", "t"], ["木鹿", "赖伊", "n"], ["火寻", "赖伊", "f"], ["赖伊", "亚俱罗", "t"], ["亚俱罗", "苫国", "f"],
    ["苫国", "拂菻", "n"], ["赖伊", "拂菻", "t"], ["亚俱罗", "末罗", "n"], ["长安", "逻些", "t"], ["逻些", "曲女城", "t"],
    ["犍陀罗", "曲女城", "n"], ["曲女城", "耽摩立底", "n"], ["犍陀罗", "提䫻", "n"], ["长安", "广州", "n"], ["长安", "交州", "t"],
    ["广州", "交州", "s"], ["广州", "占婆", "s"], ["交州", "占婆", "s"], ["占婆", "室利佛逝", "s"], ["室利佛逝", "羯荼", "s"],
    ["羯荼", "师子国", "s"], ["羯荼", "耽摩立底", "s"], ["耽摩立底", "师子国", "s"], ["师子国", "提䫻", "s"], ["提䫻", "末罗", "s"],
    ["师子国", "末罗", "s"],
  ],
  east: "长安", west: ["拂菻", "苫国", "末罗"],
  notes: [[44, 43.6, "高加索"], [51, 41.5, "里海"], [35, 43.4, "黑海"], [52.5, 25.6, "波斯湾"], [31.5, 35.0, "地中海"], [62, 16, "大食海"], [89, 14, "天竺海"], [112, 10, "涨海"], [87, 33, "吐蕃"], [78, 20, "五天竺"], [100, 46, "大漠"], [41, 22, "大食"]],
  edge: [],
};

function build(m) {
  const [l, t, r, b] = m.box.pad;
  const dLon = m.box.lon[1] - m.box.lon[0], dLat = m.box.lat[1] - m.box.lat[0];
  let sx = (W - l - r) / dLon, sy = (H - t - b) / dLat, ox = l, oy = t;
  if (m.box.uniform) {
    const mid = ((m.box.lat[0] + m.box.lat[1]) / 2) * Math.PI / 180;
    const kmW = dLon * 111 * Math.cos(mid), kmH = dLat * 111 * m.box.ky;
    const s = Math.min((W - l - r) / kmW, (H - t - b) / kmH);
    sx = s * 111 * Math.cos(mid); sy = s * 111 * m.box.ky;
    ox = l + ((W - l - r) - sx * dLon) / 2; oy = t + ((H - t - b) - sy * dLat) / 2;
    m = { ...m, unitsPerKm: s };
  }
  const proj = (lon, lat) => [ox + (lon - m.box.lon[0]) * sx, oy + (m.box.lat[1] - lat) * sy];
  const pos = {};
  let maxNudge = 0;
  for (const [name, [lon, lat, dx = 0, dy = 0]] of Object.entries(m.stations)) {
    const [x, y] = proj(lon, lat);
    pos[name] = [x + dx, y + dy];
    maxNudge = Math.max(maxNudge, Math.hypot(dx, dy));
  }
  const routes = m.routes.map(([a, b, type]) => {
    if (!pos[a] || !pos[b]) throw new Error(`unknown station ${a} / ${b}`);
    const d = Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1]);
    const n = autoLength(d);
    return { a, b, type, d, n };
  });
  return { ...m, pos, routes, sx, sy, proj, maxNudge };
}

function maxFlow(m, s, ts) {
  // unit-capacity undirected edges; super sink over ts
  const cap = new Map();
  const add = (u, v, c) => cap.set(`${u}|${v}`, (cap.get(`${u}|${v}`) || 0) + c);
  for (const r of m.routes) { add(r.a, r.b, 1); add(r.b, r.a, 1); }
  for (const t of ts) add(t, "__T", 99);
  const nodes = [...Object.keys(m.pos), "__T"];
  let flow = 0;
  for (;;) {
    const prev = new Map([[s, null]]);
    const q = [s];
    while (q.length && !prev.has("__T")) {
      const u = q.shift();
      for (const v of nodes) if (!prev.has(v) && (cap.get(`${u}|${v}`) || 0) > 0) { prev.set(v, u); q.push(v); }
    }
    if (!prev.has("__T")) return flow;
    for (let v = "__T"; prev.get(v) !== null; v = prev.get(v)) {
      const u = prev.get(v);
      cap.set(`${u}|${v}`, cap.get(`${u}|${v}`) - 1);
      cap.set(`${v}|${u}`, (cap.get(`${v}|${u}`) || 0) + 1);
    }
    flow++;
  }
}
function shortest(m, s) {
  const dist = { [s]: 0 };
  const todo = new Set(Object.keys(m.pos));
  while (todo.size) {
    let u = null;
    for (const v of todo) if (dist[v] !== undefined && (u === null || dist[v] < dist[u])) u = v;
    if (u === null) break;
    todo.delete(u);
    for (const r of m.routes) {
      const v = r.a === u ? r.b : r.b === u ? r.a : null;
      if (v && (dist[v] === undefined || dist[u] + r.n < dist[v])) dist[v] = dist[u] + r.n;
    }
  }
  return dist;
}

const COLORS = { n: "#6b5a45", f: "#c98a1e", t: "#3f6fa8", s: "#2f8f86" };
function svg(m) {
  const out = [];
  out.push(`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="'Kaiti SC','STKaiti','Songti SC',serif">`);
  out.push(`<rect width="${W}" height="${H}" fill="#f1e6cf"/><rect x="8" y="8" width="${W - 16}" height="${H - 16}" fill="none" stroke="#8a7350" stroke-width="2"/>`);
  for (const [lon, lat, text] of m.notes) { const [x, y] = m.proj(lon, lat); out.push(`<text x="${x}" y="${y}" font-size="17" fill="#a08f70" text-anchor="middle" letter-spacing="6">${text}</text>`); }
  for (const [lon, lat, text] of m.edge) { const [x, y] = m.proj(lon, lat); out.push(`<text x="${x}" y="${y}" font-size="14" fill="#8a4b2a" font-style="italic">${text}</text>`); }
  for (const r of m.routes) {
    const [x1, y1] = m.pos[r.a], [x2, y2] = m.pos[r.b];
    const ux = (x2 - x1) / r.d, uy = (y2 - y1) / r.d;
    out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${COLORS[r.type]}" stroke-width="1" opacity="0.35"/>`);
    if (r.n === 0) { out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="red" stroke-width="5"/>`); continue; }
    const { len, gap, endClearance } = spaceLength(r.d, r.n);
    for (let i = 0; i < r.n; i++) {
      const s = endClearance + i * (len + gap), e = s + len;
      out.push(`<line x1="${x1 + ux * s}" y1="${y1 + uy * s}" x2="${x1 + ux * e}" y2="${y1 + uy * e}" stroke="${COLORS[r.type]}" stroke-width="11" stroke-linecap="round"${r.type === "t" ? ' stroke-dasharray="2 5"' : ""}/>`);
    }
  }
  for (const [name, [x, y]] of Object.entries(m.pos)) {
    out.push(`<circle cx="${x}" cy="${y}" r="9" fill="#fbf6ea" stroke="#3a2d1d" stroke-width="2.5"/>`);
    out.push(`<text x="${x + 12}" y="${y - 11}" font-size="19" fill="#2a2015" stroke="#f1e6cf" stroke-width="4" paint-order="stroke">${name}</text>`);
  }
  out.push(`<text x="26" y="${H - 22}" font-size="15" fill="#5a4a35">${m.title}　·　草图，不是定稿　·　褐 普通　黄 流沙　蓝虚线 雪岭　青 海路</text>`);
  out.push("</svg>");
  return out.join("\n");
}

function stats(m) {
  const spaces = m.routes.reduce((s, r) => s + r.n, 0);
  const hist = [1, 2, 3, 4, 5, 6].map((n) => m.routes.filter((r) => r.n === n).length);
  const tooShort = m.routes.filter((r) => r.n === 0).map((r) => `${r.a}–${r.b} (${r.d.toFixed(0)})`);
  const tooLong = m.routes.filter((r) => spaceLength(r.d, 6).len > 60).map((r) => `${r.a}–${r.b} (${r.d.toFixed(0)})`);
  const deg = {};
  for (const r of m.routes) { deg[r.a] = (deg[r.a] || 0) + 1; deg[r.b] = (deg[r.b] || 0) + 1; }
  const dist = shortest(m, m.east);
  const kmLon = 111 * Math.cos((38 * Math.PI) / 180);
  return {
    stations: Object.keys(m.pos).length, routes: m.routes.length, spaces, hist,
    ferry: m.routes.filter((r) => r.type === "f").length, sea: m.routes.filter((r) => r.type === "s").length, unitsPerKm: m.unitsPerKm, tunnel: m.routes.filter((r) => r.type === "t").length,
    ferrySpaces4: m.routes.filter((r) => r.type === "f" && r.n >= 4).length,
    disjoint: maxFlow(m, m.east, m.west),
    westDist: Object.fromEntries(m.west.map((w) => [w, dist[w]])),
    far: Object.entries(dist).sort((a, b) => b[1] - a[1]).slice(0, 3),
    deg1: Object.entries(deg).filter(([, d]) => d <= 1).map(([n]) => n), deg2: Object.entries(deg).filter(([, d]) => d === 2).map(([n]) => n),
    hub: Object.entries(deg).sort((a, b) => b[1] - a[1]).slice(0, 4),
    unitsPerKmX: m.sx / kmLon, unitsPerKmY: m.sy / 111, maxNudge: m.maxNudge, tooShort, tooLong,
    hexi: dist["沙州"], tarim: dist["疏勒"] - dist["沙州"], oneShare: (m.routes.filter((r) => r.n === 1).length / m.routes.length).toFixed(2),
  };
}

const maps = [build(B), build(C), build(BP), build(D)];
const outDir = process.argv[2];
const all = {};
for (const [i, m] of maps.entries()) {
  const s = stats(m);
  all[["b", "c", "bp", "d"][i]] = s;
  if (outDir) writeFileSync(`${outDir}/silk-road-sketch-${["b", "c", "bp", "d"][i]}.svg`, svg(m));
}

if (outDir) writeFileSync(`${outDir}/stats.json`, JSON.stringify(all));
