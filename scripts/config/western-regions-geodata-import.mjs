// Cuts Natural Earth's rivers, lakes and named regions down to the sheet of the Western Regions map
// and writes scripts/config/western-regions-geodata.json, which the basemap script draws.
//   node scripts/config/western-regions-geodata-import.mjs <folder with the GeoJSON files>
// The files, from https://github.com/nvkelso/natural-earth-vector/tree/master/geojson (public domain):
//   ne_10m_rivers_lake_centerlines.geojson   rivers
//   ne_10m_lakes.geojson                     lakes as they are now
//   ne_10m_lakes_historic.geojson            lakes that have since dried or shrunk
//   ne_10m_playas.geojson                    salt flats and dry lake beds
//   ne_10m_geography_regions_polys.geojson   ranges, deserts, basins and plateaus, with their names
// Points stay as longitude and latitude, so moving the projection does not mean importing again.
// Nothing is moved or redrawn: features outside the sheet are dropped, reservoirs and one lake made
// in 1969 are dropped, and points closer than THIN degrees to the line through their neighbours go.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dir = process.argv[2];
if (!dir) throw new Error("usage: node scripts/config/western-regions-geodata-import.mjs <folder with the Natural Earth GeoJSON files>");
const read = (name) => JSON.parse(readFileSync(path.join(dir, name), "utf8")).features.filter((feature) => feature.geometry);

const SHEET = { west: 57.5, east: 112.5, south: 27, north: 47.5 };
const THIN = 0.02;
/** Lakes that did not exist in 732. Aydar Ko‘l filled from a flood release in 1969. */
const MODERN_LAKES = new Set(["Aydar Ko‘l"]);

const props = (feature) => Object.fromEntries(Object.entries(feature.properties).map(([key, value]) => [key.toLowerCase(), value]));
const round = (value) => Math.round(value * 1000) / 1000;

function lines(geometry) {
  if (geometry.type === "LineString") return [geometry.coordinates];
  if (geometry.type === "MultiLineString") return geometry.coordinates;
  if (geometry.type === "Polygon") return [geometry.coordinates[0]];
  if (geometry.type === "MultiPolygon") return geometry.coordinates.map((polygon) => polygon[0]);
  return [];
}
const onSheet = (line) => line.some(([lon, lat]) => lon >= SHEET.west && lon <= SHEET.east && lat >= SHEET.south && lat <= SHEET.north);

/** Douglas-Peucker on an open line; a closed ring is cut at its farthest point and done in halves. */
function thin(points, tolerance) {
  if (points.length < 3) return points;
  const last = points.length - 1;
  if (points[0][0] === points[last][0] && points[0][1] === points[last][1]) {
    let far = 1;
    for (let i = 2; i < last; i += 1) if (Math.hypot(points[i][0] - points[0][0], points[i][1] - points[0][1]) > Math.hypot(points[far][0] - points[0][0], points[far][1] - points[0][1])) far = i;
    return [...thin(points.slice(0, far + 1), tolerance).slice(0, -1), ...thin(points.slice(far), tolerance)];
  }
  const [ax, ay] = points[0];
  const [bx, by] = points[last];
  const span = Math.hypot(bx - ax, by - ay) || 1;
  let worst = 0;
  let index = 0;
  for (let i = 1; i < last; i += 1) {
    const distance = Math.abs((bx - ax) * (ay - points[i][1]) - (ax - points[i][0]) * (by - ay)) / span;
    if (distance > worst) { worst = distance; index = i; }
  }
  if (worst <= tolerance) return [points[0], points[last]];
  return [...thin(points.slice(0, index + 1), tolerance).slice(0, -1), ...thin(points.slice(index), tolerance)];
}
const shape = (feature) => lines(feature.geometry).filter(onSheet).map((line) => thin(line, THIN).map(([lon, lat]) => [round(lon), round(lat)]));

function take(features, keep) {
  return features.filter(keep).map((feature) => {
    const p = props(feature);
    return { name: p.name ?? null, kind: p.featurecla ?? null, rank: Number(p.scalerank ?? 0), lines: shape(feature) };
  }).filter((entry) => entry.lines.length > 0);
}

const rivers = take(read("ne_10m_rivers_lake_centerlines.geojson"), (feature) => Number(props(feature).scalerank) <= 8);
const lakes = take(read("ne_10m_lakes.geojson"), (feature) => props(feature).featurecla !== "Reservoir" && !MODERN_LAKES.has(props(feature).name) && Number(props(feature).scalerank) <= 9);
const historicLakes = take(read("ne_10m_lakes_historic.geojson"), () => true);
const playas = take(read("ne_10m_playas.geojson"), () => true);
const regions = take(read("ne_10m_geography_regions_polys.geojson"), (feature) => ["Range/mtn", "Desert", "Plateau", "Basin", "Depression", "Valley", "Plain"].includes(props(feature).featurecla));

const out = { source: "Natural Earth 10m, public domain, https://www.naturalearthdata.com", sheet: SHEET, rivers, lakes, historicLakes, playas, regions };
const target = path.join(rootDir, "scripts/config/western-regions-geodata.json");
writeFileSync(target, `${JSON.stringify(out)}\n`);
const count = (list) => list.reduce((sum, entry) => sum + entry.lines.reduce((s, line) => s + line.length, 0), 0);
for (const [name, list] of Object.entries({ rivers, lakes, historicLakes, playas, regions })) {
  console.log(`${name}: ${list.length} features, ${count(list)} points: ${[...new Set(list.map((entry) => entry.name).filter(Boolean))].join(", ")}`);
}
console.log(`wrote ${path.relative(rootDir, target)}`);
