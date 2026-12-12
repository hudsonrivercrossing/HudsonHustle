// Turns Natural Earth boundary data into scripts/config/china-outline.json: the outline the China
// basemap strokes, already projected to board units and thinned to what a 1200 x 900 sheet can show.
//   node scripts/config/china-outline-import.mjs <folder with the three GeoJSON files>
// The files, from https://github.com/nvkelso/natural-earth-vector/tree/master/geojson (public domain):
//   ne_10m_admin_0_countries_chn.geojson                          countries as China draws them: Taiwan,
//                                                                 South Tibet and Aksai Chin are inside China
//   ne_10m_admin_0_boundary_lines_maritime_indicator_chn.geojson  the dashed line in the South China Sea
//   ne_50m_admin_1_states_provinces_lines.geojson                 province lines
// Nothing is moved or redrawn here: points are projected, and points closer together than a third of
// a board unit are dropped.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { project } from "./china-map-source.mjs";
import { inset, insetPoint } from "./china-basemap.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dir = process.argv[2];
if (!dir) throw new Error("usage: node scripts/config/china-outline-import.mjs <folder with the Natural Earth GeoJSON files>");
const read = (name) => JSON.parse(readFileSync(path.join(dir, name), "utf8"));

/** Douglas-Peucker: drop points that sit within `tolerance` of the line through their neighbours. */
function thin(points, tolerance) {
  if (points.length < 3) return points;
  const last = points.length - 1;
  if (points[0][0] === points[last][0] && points[0][1] === points[last][1]) {
    // A closed ring has no line from its first point to its last, so cut it at the point farthest
    // from the start and thin the two halves.
    let far = 1;
    for (let i = 2; i < last; i += 1) {
      if (Math.hypot(points[i][0] - points[0][0], points[i][1] - points[0][1]) > Math.hypot(points[far][0] - points[0][0], points[far][1] - points[0][1])) far = i;
    }
    return [...thin(points.slice(0, far + 1), tolerance).slice(0, -1), ...thin(points.slice(far), tolerance)];
  }
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length > 0) {
    const [a, b] = stack.pop();
    const [ax, ay] = points[a];
    const [bx, by] = points[b];
    const dx = bx - ax;
    const dy = by - ay;
    const length = Math.hypot(dx, dy) || 1;
    let worst = 0;
    let index = -1;
    for (let i = a + 1; i < b; i += 1) {
      const distance = Math.abs((points[i][0] - ax) * dy - (points[i][1] - ay) * dx) / length;
      if (distance > worst) {
        worst = distance;
        index = i;
      }
    }
    if (worst > tolerance) {
      keep[index] = 1;
      stack.push([a, index], [index, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}
const round = (points) => points.map(([x, y]) => [Number(x.toFixed(1)), Number(y.toFixed(1))]);
const toBoard = (ring) => ring.map(([lon, lat]) => { const { x, y } = project(lon, lat); return [x, y]; });
const toInset = (ring) => ring.map(([lon, lat]) => insetPoint(lon, lat));
const box = (points) => {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
};
const overlaps = (b, frame) => b.left < frame.right && b.right > frame.left && b.top < frame.bottom && b.bottom > frame.top;
const outerRings = (feature) => (feature.geometry.type === "Polygon" ? [feature.geometry.coordinates[0]] : feature.geometry.coordinates.map((polygon) => polygon[0]));

const countries = read("ne_10m_admin_0_countries_chn.geojson").features;
const isChina = (feature) => feature.properties.SOV_A3 === "CH1" || ["CHN", "HKG", "MAC", "TWN"].includes(feature.properties.ADM0_A3);
const sheet = { left: -20, right: 1220, top: -20, bottom: 920 };
const insetFrame = { left: inset.x, right: inset.x + inset.width, top: inset.y, bottom: inset.y + inset.height };

const land = [];
const islands = [];
const neighbours = [];
const insetLand = [];
const insetIslands = [];
const insetNeighbours = [];
for (const feature of countries) {
  const china = isChina(feature);
  for (const ring of outerRings(feature)) {
    const onBoard = toBoard(ring);
    const b = box(onBoard);
    if (overlaps(b, sheet)) {
      if (china && b.right - b.left < 2.2 && b.bottom - b.top < 2.2) {
        islands.push([Number(((b.left + b.right) / 2).toFixed(1)), Number(((b.top + b.bottom) / 2).toFixed(1))]);
      } else {
        (china ? land : neighbours).push(round(thin(onBoard, china ? 0.3 : 1)));
      }
    }
    const inInset = toInset(ring);
    const ib = box(inInset);
    if (overlaps(ib, insetFrame)) {
      if (china && ib.right - ib.left < 1.6 && ib.bottom - ib.top < 1.6) {
        insetIslands.push([Number(((ib.left + ib.right) / 2).toFixed(1)), Number(((ib.top + ib.bottom) / 2).toFixed(1))]);
      } else {
        (china ? insetLand : insetNeighbours).push(round(thin(inInset, 0.25)));
      }
    }
  }
}

const dashes = read("ne_10m_admin_0_boundary_lines_maritime_indicator_chn.geojson").features.map((feature) => feature.geometry.coordinates);
const provinces = read("ne_50m_admin_1_states_provinces_lines.geojson")
  .features.filter((feature) => feature.properties.ADM0_A3 === "CHN")
  .flatMap((feature) => (feature.geometry.type === "LineString" ? [feature.geometry.coordinates] : feature.geometry.coordinates));

const outline = {
  source: "Natural Earth 5 (public domain): ne_10m_admin_0_countries_chn, ne_10m_admin_0_boundary_lines_maritime_indicator_chn, ne_50m_admin_1_states_provinces_lines",
  projection: "Albers equal-area conic, parallels 25N and 47N, centre 105E; board units as in china-map-source.mjs",
  land,
  islands,
  neighbours,
  provinceLines: provinces.map((line) => round(thin(toBoard(line), 0.4))),
  dashLines: dashes.map((line) => round(toBoard(line))),
  insetLand,
  insetIslands,
  insetNeighbours,
  insetDashLines: dashes.map((line) => round(toInset(line)))
};
const outPath = path.join(rootDir, "scripts/config/china-outline.json");
writeFileSync(outPath, `${JSON.stringify(outline)}\n`);
const count = (rings) => rings.reduce((sum, ring) => sum + ring.length, 0);
console.log(`wrote ${path.relative(rootDir, outPath)} (${Math.round(readFileSync(outPath).length / 1024)} KB): land ${land.length} rings / ${count(land)} points, ${islands.length} small islands, neighbours ${neighbours.length} rings / ${count(neighbours)} points, ${outline.provinceLines.length} province lines, ${dashes.length} dashes, inset ${insetLand.length} + ${insetNeighbours.length} rings, ${insetIslands.length} inset islands`);
