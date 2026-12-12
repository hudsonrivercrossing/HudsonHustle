// Draws the Eighty Days basemap: the world of 1872 as a scroll from London east to New York, in the
// manner of an engraved sea chart, with Mr. Fogg's days and ships written along his way.
//   pnpm --filter @hudson-hustle/game-data build
//   node scripts/config/eighty-days-basemap.mjs                   writes apps/web/public/basemaps/eighty-days-1872-v1.webp
//   node scripts/config/eighty-days-basemap.mjs --preview out.png also draws the routes on top, to check by eye
// The board does not keep one scale: Europe, India and the United States are drawn large and the
// oceans small. So the coastlines (eighty-days-coastlines.mjs, real latitudes and longitudes) are bent
// to fit: every station is a fixed point that pulls the land near it to where the board puts that
// station, and `anchors` below pull coasts clear of the sea routes.
// The drawing is an SVG rendered by the Chromium that Playwright installs; `cwebp` writes the file.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { stations } from "./eighty-days-map-source.mjs";
import { land, moreLand } from "./eighty-days-coastlines.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outPath = path.join(rootDir, "apps/web/public/basemaps/eighty-days-1872-v1.webp");
const WIDTH = 1200;
const HEIGHT = 900;
const SCALE = 4 / 3; // rendered at 1600 x 1200

// ── Where a place on the globe falls on the sheet ───────────────────────────────────────────────

/** Straight-line interpolation through [input, output] pairs, carried on past both ends. */
function alongKnots(knots, value) {
  let index = 1;
  while (index < knots.length - 1 && value > knots[index][0]) index += 1;
  const [a, b] = [knots[index - 1], knots[index]];
  return a[1] + ((value - a[0]) * (b[1] - a[1])) / (b[0] - a[0]);
}

// A first, even-handed placing: longitude east of Greenwich to x, latitude to y.
const xOfLongitude = [[-20, -40], [-6, 45], [0, 80], [18, 228], [32.5, 300], [45, 335], [57.5, 390], [73, 458], [82, 510], [88, 565], [104, 625], [114, 685], [121.5, 703], [140, 758], [202, 822], [237.6, 880], [248, 962], [264, 1045], [272, 1105], [286, 1160], [300, 1215]];
const yOfLatitude = [[-55, 930], [-34, 845], [-20, 822], [-6, 800], [1, 768], [6, 752], [13, 640], [22, 525], [30, 440], [35, 350], [40, 300], [45, 240], [52, 150], [60, 70], [70, 0], [80, -60]];
const eastLongitude = (lon) => (lon < -30 ? lon + 360 : lon);
const firstPlacing = (lat, lon) => [alongKnots(xOfLongitude, eastLongitude(lon)), alongKnots([...yOfLatitude].sort((a, b) => a[0] - b[0]), lat)];

// Coasts pulled to where the sea routes need them: [latitude, longitude, board x, board y].
const anchors = [
  // The Atlantic strip down the left edge: the steamer track runs between the neatline and the land
  [48.5, -4.7, 62, 165], [43.3, -9, 50, 235], [38.7, -9.4, 52, 300], [35.8, -5.8, 48, 372], [33.6, -7.6, 62, 400], [28, -13, 50, 470],
  [14.7, -17.5, 42, 560], [7, -12.5, 52, 620], [4.4, -7.5, 70, 655], [5, -2, 95, 660], [6.3, 3.4, 120, 658], [4, 9.5, 140, 680],
  [-1, 9, 142, 715], [-12, 13.7, 150, 770], [-22, 14.4, 158, 805],
  // The Mediterranean: Italy and Greece north of the tracks to Suez, Africa south of them
  [38, 16, 215, 345], [37.2, 10, 170, 388], [32.9, 13.2, 205, 432], [30.3, 19, 240, 456], [32.8, 21.5, 255, 446], [31.2, 30, 288, 452],
  [36.5, 22.8, 270, 345], [36.2, 33, 305, 375], [33, 35.2, 318, 410],
  // The Red Sea under the twin track, and Arabia north of the Bombay track
  [22, 37, 296, 540], [21.5, 39.1, 342, 535], [15.5, 39.5, 307, 600], [16, 42.8, 351, 598], [12.5, 43.3, 322, 642],
  [15, 51, 352, 604], [17, 55, 372, 588], [22.5, 59.8, 405, 560],
  // India: the Coromandel coast west of the Madras steamers
  [16, 81.2, 532, 600], [19.5, 85, 548, 545], [8.1, 77.5, 496, 715],
  // Burma and Malaya east of the Bay of Bengal track, Indo-China west of the China Sea track
  [16, 94.3, 598, 575], [13, 98.5, 612, 640], [8, 98.3, 622, 700], [5.5, 100.3, 628, 735],
  [8.6, 105, 640, 672], [10.5, 107, 648, 650], [13, 109.3, 656, 622], [17, 107, 664, 590], [21.5, 108.5, 672, 560],
  // Sumatra between the Malacca track and the Sunda track; Borneo and the Philippines east of the Batavia track
  [5.6, 95.3, 560, 790], [0, 103.5, 630, 792], [-5.8, 105.7, 662, 852], [-4, 102, 625, 838], [-1, 100.3, 600, 826], [1.5, 98.8, 578, 812],
  [1.5, 109.2, 756, 775], [7, 117, 786, 715], [-3.5, 116.3, 790, 830], [1, 118.8, 815, 775],
  [18.5, 121, 750, 600], [14.5, 120.6, 748, 640], [6, 125.5, 778, 705], [25.2, 121.6, 716, 500],
  // America: the Pacific track keeps off Mexico; the Gulf and Caribbean tracks thread the islands
  [23, -109.5, 940, 520], [17, -100.5, 1000, 625], [14, -91.5, 1060, 660], [9, -79.5, 1112, 706], [15.8, -84, 1080, 660],
  [21.5, -87, 1060, 600], [22, -84.9, 1118, 585], [20.2, -74.2, 1142, 612], [25.2, -80.4, 1140, 535], [18.3, -74.3, 1190, 612], [19.8, -73.4, 1192, 596],
  [35.2, -75.5, 1150, 385], [32, -81, 1140, 440], [30.3, -81.4, 1138, 470], [42, -70.7, 1185, 265], [11, -74.8, 1150, 715]
];

const fixedPoints = [...stations.map((station) => [station.lat, station.lon, station.x, station.y]), ...anchors].map(([lat, lon, x, y]) => {
  const [bx, by] = firstPlacing(lat, lon);
  return { bx, by, dx: x - bx, dy: y - by };
});

/** Solves the square system `matrix * x = right` in place (Gaussian elimination with pivoting). */
function solve(matrix, right) {
  const size = right.length;
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) if (Math.abs(matrix[row][column]) > Math.abs(matrix[pivot][column])) pivot = row;
    [matrix[column], matrix[pivot]] = [matrix[pivot], matrix[column]];
    [right[column], right[pivot]] = [right[pivot], right[column]];
    for (let row = column + 1; row < size; row += 1) {
      const factor = matrix[row][column] / matrix[column][column];
      if (factor === 0) continue;
      for (let k = column; k < size; k += 1) matrix[row][k] -= factor * matrix[column][k];
      right[row] -= factor * right[column];
    }
  }
  const x = Array(size).fill(0);
  for (let row = size - 1; row >= 0; row -= 1) {
    let sum = right[row];
    for (let k = row + 1; k < size; k += 1) sum -= matrix[row][k] * x[k];
    x[row] = sum / matrix[row][row];
  }
  return x;
}

// The shift from the first placing is a thin-plate spline through the fixed points: the smoothest
// sheet that carries each of them (nearly) to its board position. STIFFNESS lets it miss a point by
// a few units rather than crease the land between two points that pull opposite ways.
const STIFFNESS = 150;
const bend = (dx, dy) => {
  const squared = dx * dx + dy * dy;
  return squared === 0 ? 0 : 0.5 * squared * Math.log(squared);
};
function fitSpline(values) {
  const count = fixedPoints.length;
  const matrix = Array.from({ length: count + 3 }, () => Array(count + 3).fill(0));
  const right = Array(count + 3).fill(0);
  fixedPoints.forEach((a, i) => {
    fixedPoints.forEach((b, j) => {
      matrix[i][j] = bend(a.bx - b.bx, a.by - b.by) + (i === j ? STIFFNESS : 0);
    });
    matrix[i][count] = matrix[count][i] = 1;
    matrix[i][count + 1] = matrix[count + 1][i] = a.bx;
    matrix[i][count + 2] = matrix[count + 2][i] = a.by;
    right[i] = values[i];
  });
  return solve(matrix, right);
}
const splineX = fitSpline(fixedPoints.map((point) => point.dx));
const splineY = fitSpline(fixedPoints.map((point) => point.dy));

/** Board position of a place: the first placing, shifted by the spline. */
export function place(lat, lon) {
  const [bx, by] = firstPlacing(lat, lon);
  const count = fixedPoints.length;
  let dx = splineX[count] + splineX[count + 1] * bx + splineX[count + 2] * by;
  let dy = splineY[count] + splineY[count + 1] * bx + splineY[count + 2] * by;
  fixedPoints.forEach((point, index) => {
    const weight = bend(bx - point.bx, by - point.by);
    dx += splineX[index] * weight;
    dy += splineY[index] * weight;
  });
  return [bx + dx, by + dy];
}

/** A coast as an SVG path, with points added so it bends smoothly through the stretching. */
function coastPath(points, closed = true) {
  const out = [];
  const count = closed ? points.length : points.length - 1;
  for (let index = 0; index < count; index += 1) {
    const [lat1, lon1] = points[index];
    const [lat2, lon2raw] = points[(index + 1) % points.length];
    const lonStep = eastLongitude(lon2raw) - eastLongitude(lon1);
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(lonStep), Math.abs(lat2 - lat1)) / 0.8));
    for (let step = 0; step < steps; step += 1) {
      out.push(place(lat1 + ((lat2 - lat1) * step) / steps, eastLongitude(lon1) + (lonStep * step) / steps));
    }
  }
  if (!closed) out.push(place(points.at(-1)[0], eastLongitude(points.at(-1)[1])));
  return `${out.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")}${closed ? "Z" : ""}`;
}

// ── What is written on the sheet ────────────────────────────────────────────────────────────────

const INK = "#4a3620";
const SEA_INK = "#3f5f6e";
const RED = "#8c2f22";

// Lands and seas, as an atlas of the 1870s named them. [text, x, y, size, rotation, letter spacing]
const landNames = [
  ["FRANCE", 88, 230, 11, 0, 2], ["TURKEY", 352, 332, 11, 0, 3], ["ARABIA", 404, 452, 12, 0, 4], ["PERSIA", 430, 402, 11, 0, 4],
  ["RUSSIAN EMPIRE", 470, 252, 15, 0, 9], ["SIBERIA", 640, 216, 14, 0, 10], ["CHINESE EMPIRE", 600, 340, 12, 0, 5], ["JAPAN", 814, 296, 10, 0, 2],
  ["CAPE COLONY", 238, 770, 10, 0, 2], ["BORNEO", 786, 790, 10, 0, 2], ["NEW HOLLAND", 820, 880, 11, 0, 4],
  ["BRITISH AMERICA", 1000, 130, 13, 0, 7], ["UNITED STATES", 992, 456, 12, 0, 6], ["MEXICO", 985, 590, 11, 0, 4],
  ["NEW GRANADA", 1150, 806, 10, 0, 2]
];
const seaNames = [
  ["Mediterranean", 166, 420, 11, 12, 1], ["Arabian Sea", 418, 650, 12, 0, 2],
  ["INDIAN OCEAN", 420, 880, 15, 0, 9], ["Bay of Bengal", 568, 620, 11, -76, 1], ["China Sea", 688, 668, 11, -74, 1],
  ["PACIFIC OCEAN", 905, 762, 17, 0, 10], ["North Pacific", 818, 130, 12, 0, 4], ["Gulf of Mexico", 1040, 618, 10, 0, 1]
];

// Mr. Fogg's day count at each stop, from his notebook as the novel gives it (chapters 7 to 37).
// [text, x, y, anchor]
const foggDays = [
  ["2 Oct. 1872, 8.45 p.m.", 156, 62, "start"],
  ["9 Oct.", 340, 476, "start"],
  ["20 Oct.", 398, 566, "end"],
  ["25 Oct.", 582, 498, "start"],
  ["6 Nov.", 703, 578, "start"],
  ["14 Nov.", 774, 334, "start"],
  ["3 Dec.", 898, 404, "start"]
];

// Ships and incidents, written along the track. [text, x, y, rotation, colour]
const trackNotes = [
  ["Mongolia", 298, 348, 64, SEA_INK],
  ["Suez Canal 1869", 288, 468, 0, INK, "end"],
  ["Mt. Cenis", 208, 214, 54, INK],
  ["Kholby: rails end", 440, 510, -70, RED],
  ["Rangoon", 608, 598, 77, SEA_INK],
  ["Carnatic", 768, 500, -80, SEA_INK],
  ["Tankadere", 682, 482, 0, RED, "end"],
  ["General Grant", 818, 170, 0, SEA_INK, "middle"],
  ["Fort Kearney", 1000, 170, 0, RED, "middle"],
  ["Panama R.R. 1855", 1110, 752, 0, INK, "middle"],
  ["the old way round", 48, 762, 43, SEA_INK],
  ["Sunda Strait", 600, 842, 8, SEA_INK, "end"]
];

// Mr. Fogg's time-table, set in the blank of Africa where older maps put elephants.
const timeTable = [
  ["London to Suez", 7],
  ["Suez to Bombay", 13],
  ["Bombay to Calcutta", 3],
  ["Calcutta to Hong Kong", 13],
  ["Hong Kong to Yokohama", 6],
  ["Yokohama to San Francisco", 22],
  ["San Francisco to New York", 7],
  ["New York to London", 9]
];

const text = (value, x, y, size, options = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" ${options.anchor ? `text-anchor="${options.anchor}"` : ""} ${options.spacing ? `letter-spacing="${options.spacing}"` : ""} ${options.italic ? 'font-style="italic"' : ""} ${options.fill ? `fill="${options.fill}"` : ""} ${options.opacity ? `opacity="${options.opacity}"` : ""} ${options.rotate ? `transform="rotate(${options.rotate} ${x} ${y})"` : ""}>${value}</text>`;

function graticule() {
  let lines = "";
  for (let lon = -20; lon <= 300; lon += 20) {
    const points = [];
    for (let lat = 70; lat >= -50; lat -= 4) points.push(place(lat, lon));
    lines += `<path d="${points.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")}"/>`;
  }
  for (const lat of [60, 40, 20, 0, -20, -40]) {
    const points = [];
    for (let lon = -24; lon <= 304; lon += 4) points.push(place(lat, lon));
    lines += `<path d="${points.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")}" ${lat === 0 ? 'stroke-width="1.1"' : ""}/>`;
  }
  return lines;
}

function compassRose(cx, cy, radius) {
  let rose = "";
  for (let index = 0; index < 32; index += 1) {
    const angle = (index * Math.PI) / 16;
    rose += `<path d="M${cx} ${cy}L${(cx + Math.sin(angle) * 1500).toFixed(1)} ${(cy - Math.cos(angle) * 1500).toFixed(1)}" stroke="${INK}" stroke-width="0.45" opacity="${index % 4 === 0 ? 0.3 : 0.14}"/>`;
  }
  let star = "";
  for (let index = 0; index < 16; index += 1) {
    const angle = (index * Math.PI) / 8;
    const reach = index % 4 === 0 ? radius : index % 2 === 0 ? radius * 0.66 : radius * 0.4;
    const side = Math.PI / 16;
    const tip = [cx + Math.sin(angle) * reach, cy - Math.cos(angle) * reach];
    const left = [cx + Math.sin(angle - side) * radius * 0.16, cy - Math.cos(angle - side) * radius * 0.16];
    const right = [cx + Math.sin(angle + side) * radius * 0.16, cy - Math.cos(angle + side) * radius * 0.16];
    star += `<path d="M${cx} ${cy}L${left.map((v) => v.toFixed(1)).join(" ")}L${tip.map((v) => v.toFixed(1)).join(" ")}Z" fill="${INK}" opacity="0.5"/>`;
    star += `<path d="M${cx} ${cy}L${right.map((v) => v.toFixed(1)).join(" ")}L${tip.map((v) => v.toFixed(1)).join(" ")}Z" fill="#efe3c4" stroke="${INK}" stroke-width="0.5" opacity="0.7"/>`;
  }
  return { rhumbs: rose, star: `${star}<circle cx="${cx}" cy="${cy}" r="${radius * 0.72}" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.5"/><text x="${cx}" y="${cy - radius - 5}" text-anchor="middle" font-size="12" fill="${INK}" opacity="0.75">N</text>` };
}

export function basemapSvg() {
  const coasts = [...Object.values(land), ...Object.values(moreLand)].map((points) => coastPath(points)).join("");
  const seas = "";
  const rose = compassRose(962, 838, 36);
  const dateLine = [];
  for (let lat = 62; lat >= -40; lat -= 4) dateLine.push(place(lat, 180));
  const tableX = 86;
  const tableY = 506;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH * SCALE}" height="${HEIGHT * SCALE}" font-family="Baskerville, 'Baskerville Old Face', 'Hoefler Text', Georgia, serif">
  <defs>
    <radialGradient id="paper" cx="50%" cy="46%" r="78%"><stop offset="0" stop-color="#f3ead2"/><stop offset="0.7" stop-color="#ead9b4"/><stop offset="1" stop-color="#d9c294"/></radialGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="1872"/><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.26  0 0 0 0 0.14  0 0 0 0.09 0"/></filter>
    <filter id="blot" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="3" seed="80"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.16  0 0 0 0.5 -0.2"/></filter>
    <clipPath id="sheet"><rect width="${WIDTH}" height="${HEIGHT}"/></clipPath>
    <clipPath id="land-only"><path d="${coasts}"/></clipPath>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#paper)"/>
  <g clip-path="url(#sheet)">
    <g>${rose.rhumbs}</g>
    <g fill="none" stroke="${SEA_INK}" stroke-width="0.6" opacity="0.3">${graticule()}</g>
    <!-- water lining: the coast repeated outwards, fainter each time -->
    <g fill="none" stroke="${SEA_INK}" stroke-linejoin="round">
      <path d="${coasts}" stroke-width="21" opacity="0.07"/>
      <path d="${coasts}" stroke-width="14" opacity="0.09"/>
      <path d="${coasts}" stroke-width="8" opacity="0.12"/>
    </g>
    <path d="${coasts}" fill="#e6d5a8" stroke="none"/>
    <g clip-path="url(#land-only)"><path d="${coasts}" fill="none" stroke="#b79a5e" stroke-width="9" opacity="0.35" stroke-linejoin="round"/></g>
    <path d="${coasts}" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" opacity="0.85"/>
    <path d="${seas}" fill="#efe3c4" stroke="${INK}" stroke-width="0.8" opacity="0.9"/>
    <path d="${dateLine.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")}" fill="none" stroke="${RED}" stroke-width="0.9" stroke-dasharray="5 4" opacity="0.6"/>
    ${text("180° — a day gained, going east", place(8, 180)[0] + 5, place(8, 180)[1], 11.5, { italic: true, fill: RED, rotate: 90, opacity: 0.8 })}

    <g fill="${INK}" opacity="0.5">${landNames.map(([value, x, y, size, rotate, spacing]) => text(value, x, y, size, { anchor: "middle", spacing, rotate })).join("")}</g>
    <g fill="${SEA_INK}" opacity="0.62">${seaNames.map(([value, x, y, size, rotate, spacing]) => text(value, x, y, size, { anchor: "middle", spacing, rotate, italic: true })).join("")}</g>
    <g opacity="0.78">${trackNotes.map(([value, x, y, rotate, fill, anchor]) => text(value, x, y, 12.5, { italic: true, rotate, fill, anchor })).join("")}</g>
    <g fill="${RED}" opacity="0.8">${foggDays.map(([value, x, y, anchor]) => text(value, x, y, 12.5, { anchor, italic: true })).join("")}</g>

    <!-- off the sheet: the Atlantic -->
    <g fill="${SEA_INK}" opacity="0.85" font-size="12.5" font-style="italic">
      <text x="1188" y="34" text-anchor="end" fill="${RED}">11 Dec.: the China gone, 45 minutes late</text>
      <text x="1188" y="50" text-anchor="end">the Henrietta, by Queenstown to Liverpool →</text>
      <text x="18" y="32">← 21 Dec.: from Liverpool, by train to London</text>
    </g>

    <!-- the cartouche -->
    <g fill="${INK}" text-anchor="middle">
      <path d="M322 40H738" stroke="${INK}" stroke-width="1.3"/><path d="M322 44.5H738" stroke="${INK}" stroke-width="0.45"/>
      <text x="530" y="70" font-size="15" letter-spacing="7" opacity="0.8">AROUND THE WORLD IN</text>
      <text x="530" y="110" font-size="36" letter-spacing="10" opacity="0.86">EIGHTY DAYS</text>
      <text x="530" y="134" font-size="12" font-style="italic" opacity="0.82">A Chart of the Mail Steamers and Railways of the Globe, 1872,</text>
      <text x="530" y="150" font-size="12" font-style="italic" opacity="0.82">shewing the track of Phileas Fogg, Esq., for a wager of £20,000</text>
      <path d="M322 163.5H738" stroke="${INK}" stroke-width="0.45"/><path d="M322 168H738" stroke="${INK}" stroke-width="1.3"/>
    </g>

    <!-- the time-table -->
    <g fill="${INK}" opacity="0.78" font-size="12">
      <text x="${tableX}" y="${tableY}" font-size="12" letter-spacing="1.5">MR. FOGG'S TIME-TABLE</text>
      <path d="M${tableX} ${tableY + 6}H${tableX + 178}" stroke="${INK}" stroke-width="0.7"/>
      ${timeTable.map(([leg, days], index) => `<text x="${tableX}" y="${tableY + 22 + index * 15.5}" font-style="italic">${leg}</text><text x="${tableX + 178}" y="${tableY + 22 + index * 15.5}" text-anchor="end">${days}</text>`).join("")}
      <path d="M${tableX} ${tableY + 14 + timeTable.length * 15.5}H${tableX + 178}" stroke="${INK}" stroke-width="0.7"/>
      <text x="${tableX}" y="${tableY + 30 + timeTable.length * 15.5}" letter-spacing="1">DAYS</text><text x="${tableX + 178}" y="${tableY + 30 + timeTable.length * 15.5}" text-anchor="end">80</text>
    </g>

    ${rose.star}
    <rect width="${WIDTH}" height="${HEIGHT}" filter="url(#blot)" opacity="0.5"/>
    <rect width="${WIDTH}" height="${HEIGHT}" filter="url(#grain)"/>
    <rect x="7" y="7" width="${WIDTH - 14}" height="${HEIGHT - 14}" fill="none" stroke="${INK}" stroke-width="1.6" opacity="0.6"/>
    <rect x="11" y="11" width="${WIDTH - 22}" height="${HEIGHT - 22}" fill="none" stroke="${INK}" stroke-width="0.5" opacity="0.6"/>
  </g>
</svg>`;
}

/** The routes, stations and name boxes of the map, drawn over the sheet for a look by eye. */
async function boardOverlay() {
  const data = await import(path.join(rootDir, "packages/game-data/dist/index.js"));
  const map = data.getHudsonHustleMapByConfigId("eighty-days");
  const tint = { normal: "#3a2f22", ferry: "#2f5f86", tunnel: "#9c3a2a" };
  let overlay = "";
  for (const route of map.routes) {
    for (const space of data.routeSpaces(route, map)) {
      overlay += `<polyline points="${space.points.map((point) => `${point.x},${point.y}`).join(" ")}" fill="none" stroke="${tint[route.type]}" stroke-width="12" stroke-linecap="round" opacity="0.8"/>`;
    }
  }
  for (const city of map.cities) {
    const box = data.labelBox(city);
    overlay += `<circle cx="${city.x}" cy="${city.y}" r="12" fill="#f8f5ef" stroke="#453221" stroke-width="3"/>`;
    overlay += `<rect x="${box.left}" y="${box.top}" width="${box.right - box.left}" height="${box.bottom - box.top}" fill="#fff8ec" opacity="0.8"/>`;
    overlay += `<text x="${(box.left + box.right) / 2}" y="${box.bottom - 5}" text-anchor="middle" font-size="16" font-weight="700" font-family="Georgia,serif">${city.label ?? city.name}</text>`;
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
  const pngPath = path.join(mkdtempSync(path.join(os.tmpdir(), "eighty-days-basemap-")), "sheet.png");
  writeFileSync(pngPath, png);
  execFileSync("cwebp", ["-quiet", "-q", "78", "-m", "6", pngPath, "-o", outPath]);
  console.log(`wrote ${path.relative(rootDir, outPath)} (${Math.round(readFileSync(outPath).length / 1024)} KB)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
