// Generates src/games/world-puzzle/shapes.ts: simplified SVG outlines of the seven continents
// (world map) and of the twelve largest countries of Europe (Europe map).
//
// Source data: Natural Earth (public domain, naturalearthdata.com) via the `world-atlas` npm
// package (110m for the world, 50m for Europe). Projected with d3-geo, merged with
// polygon-clipping, then simplified. Run with Bun (it reads the TypeScript content file):
//
//   bun scripts/world-shapes.mjs
//
// Re-run it when the continent/country lists or ocean label spots in
// src/content/en/geography.ts change, or when world-atlas is updated. Commit the output.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { geoAzimuthalEqualArea, geoEqualEarth, geoPath, geoStream } from 'd3-geo';
import { feature } from 'topojson-client';
import polygonClipping from 'polygon-clipping';
import { geography } from '../src/content/en/geography.ts';

const require = createRequire(import.meta.url);
const OUT = new URL('../src/games/world-puzzle/shapes.ts', import.meta.url);
const load = (file) => JSON.parse(readFileSync(require.resolve(`world-atlas/${file}`), 'utf8'));

// Continent of each Natural Earth country, following the UN M49 regions (unstats.un.org/unsd/methodology/m49)
// with the usual seven-continent split: the Caribbean and Central America are North America;
// Turkey, Cyprus, the Caucasus and Kazakhstan are Asia. Russia is split at 60°E (roughly the Ural Mountains).
const CONTINENTS = {
  europe: ['Albania', 'Austria', 'Belarus', 'Belgium', 'Bosnia and Herz.', 'Bulgaria', 'Croatia', 'Czechia', 'Denmark', 'Estonia',
    'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Iceland', 'Ireland', 'Italy', 'Kosovo', 'Latvia', 'Lithuania', 'Luxembourg',
    'Macedonia', 'Moldova', 'Montenegro', 'Netherlands', 'Norway', 'Poland', 'Portugal', 'Romania', 'Serbia', 'Slovakia', 'Slovenia',
    'Spain', 'Sweden', 'Switzerland', 'Ukraine', 'United Kingdom'],
  africa: ['Algeria', 'Angola', 'Benin', 'Botswana', 'Burkina Faso', 'Burundi', 'Cameroon', 'Central African Rep.', 'Chad', 'Congo',
    "Côte d'Ivoire", 'Dem. Rep. Congo', 'Djibouti', 'Egypt', 'Eq. Guinea', 'Eritrea', 'Ethiopia', 'Gabon', 'Gambia', 'Ghana', 'Guinea',
    'Guinea-Bissau', 'Kenya', 'Lesotho', 'Liberia', 'Libya', 'Madagascar', 'Malawi', 'Mali', 'Mauritania', 'Morocco', 'Mozambique',
    'Namibia', 'Niger', 'Nigeria', 'Rwanda', 'S. Sudan', 'Senegal', 'Sierra Leone', 'Somalia', 'Somaliland', 'South Africa', 'Sudan',
    'Tanzania', 'Togo', 'Tunisia', 'Uganda', 'W. Sahara', 'Zambia', 'Zimbabwe', 'eSwatini'],
  'north-america': ['Bahamas', 'Belize', 'Canada', 'Costa Rica', 'Cuba', 'Dominican Rep.', 'El Salvador', 'Greenland', 'Guatemala',
    'Haiti', 'Honduras', 'Jamaica', 'Mexico', 'Nicaragua', 'Panama', 'Puerto Rico', 'United States of America', 'Trinidad and Tobago'],
  'south-america': ['Argentina', 'Bolivia', 'Brazil', 'Chile', 'Colombia', 'Ecuador', 'Falkland Is.', 'Guyana', 'Paraguay', 'Peru',
    'Suriname', 'Uruguay', 'Venezuela'],
  oceania: ['Australia', 'Fiji', 'New Caledonia', 'New Zealand', 'Papua New Guinea', 'Solomon Is.', 'Vanuatu'],
  antarctica: ['Antarctica'],
  asia: ['Afghanistan', 'Armenia', 'Azerbaijan', 'Bangladesh', 'Bhutan', 'Brunei', 'Cambodia', 'China', 'Cyprus', 'Georgia', 'India',
    'Indonesia', 'Iran', 'Iraq', 'Israel', 'Japan', 'Jordan', 'Kazakhstan', 'Kuwait', 'Kyrgyzstan', 'Laos', 'Lebanon', 'Malaysia',
    'Mongolia', 'Myanmar', 'N. Cyprus', 'Nepal', 'North Korea', 'Oman', 'Pakistan', 'Palestine', 'Philippines', 'Qatar',
    'Saudi Arabia', 'South Korea', 'Sri Lanka', 'Syria', 'Taiwan', 'Tajikistan', 'Thailand', 'Timor-Leste', 'Turkey', 'Turkmenistan',
    'United Arab Emirates', 'Uzbekistan', 'Vietnam', 'Yemen'],
};
/** Left out of the world map: far-off specks that would only clutter it. */
const SKIP = new Set(['Fr. S. Antarctic Lands']);

const EUROPE_NAMES = {
  ukraine: 'Ukraine', france: 'France', spain: 'Spain', sweden: 'Sweden', germany: 'Germany', finland: 'Finland', norway: 'Norway',
  poland: 'Poland', italy: 'Italy', 'united-kingdom': 'United Kingdom', romania: 'Romania', belarus: 'Belarus',
};

const W = 1000;

/** Project a GeoJSON geometry through d3 (which clips at the map edge) and collect every ring as its own polygon. */
function projectRings(geom, projection) {
  const rings = [];
  let ring = null;
  geoStream(geom, projection.stream({
    point(x, y) { ring?.push([x, y]); },
    lineStart() { ring = []; },
    lineEnd() { if (ring && ring.length > 2) rings.push(ring); ring = null; },
    polygonStart() {},
    polygonEnd() {},
    sphere() {},
  }));
  return rings.map((r) => [[...r, r[0]]]);
}

const ringArea = (r) => {
  let a = 0;
  for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
  return Math.abs(a / 2);
};

/** Douglas–Peucker on an open polyline. */
function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  let best = -1;
  let at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1e-9;
    const d = Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / len;
    if (d > best) [best, at] = [d, i];
  }
  if (best <= tol) return [a, b];
  return [...dp(pts.slice(0, at + 1), tol).slice(0, -1), ...dp(pts.slice(at), tol)];
}

function simplifyRing(r, tol) {
  const open = r.slice(0, -1);
  // Split at the point farthest from the first, so the ring keeps its shape.
  let far = 0;
  open.forEach((p, i) => { if (Math.hypot(p[0] - open[0][0], p[1] - open[0][1]) > Math.hypot(open[far][0] - open[0][0], open[far][1] - open[0][1])) far = i; });
  const one = dp(open.slice(0, far + 1), tol);
  const two = dp([...open.slice(far), open[0]], tol);
  return [...one, ...two.slice(1, -1)];
}

/** Merge polygons, simplify, drop specks; returns rings in output units. */
function shape(polys, { tol, minArea }) {
  const merged = polygonClipping.union(...polys);
  const rings = [];
  for (const poly of merged)
    for (const r of poly) {
      if (ringArea(r) < minArea) continue;
      const s = simplifyRing(r, tol).map(([x, y]) => [Math.round(x), Math.round(y)]);
      const dedup = s.filter((p, i) => i === 0 || p[0] !== s[i - 1][0] || p[1] !== s[i - 1][1]);
      if (dedup.length >= 3) rings.push(dedup);
    }
  return rings;
}

const toPath = (rings) => rings.map((r) => `M${r.map((p) => p.join(' ')).join('L')}Z`).join('');

function bbox(rings) {
  const xs = rings.flat().map((p) => p[0]);
  const ys = rings.flat().map((p) => p[1]);
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
  return [x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0];
}

function inside(rings, x, y) {
  let c = false;
  for (const r of rings)
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i];
      const [xj, yj] = r[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
  return c;
}

function edgeDist(rings, x, y) {
  let best = Infinity;
  for (const r of rings)
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [ax, ay] = r[j];
      const [bx, by] = r[i];
      const dx = bx - ax;
      const dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    }
  return best;
}

/** A point well inside the shape (its biggest ring), found on a fine grid. */
function innerPoint(rings) {
  const main = rings.reduce((a, b) => (ringArea([...b, b[0]]) > ringArea([...a, a[0]]) ? b : a));
  const [x0, y0, w, h] = bbox([main]);
  let best = [x0 + w / 2, y0 + h / 2];
  let bestD = -1;
  for (let i = 1; i < 60; i++)
    for (let j = 1; j < 60; j++) {
      const x = x0 + (w * i) / 60;
      const y = y0 + (h * j) / 60;
      if (!inside([main], x, y)) continue;
      const d = edgeDist([main], x, y);
      if (d > bestD) [best, bestD] = [[x, y], d];
    }
  return best.map(Math.round);
}

const entry = (rings) => ({ d: toPath(rings), box: bbox(rings), at: innerPoint(rings) });

// ---------- World: the seven continents ----------
const world110 = load('countries-110m.json');
const countries = feature(world110, world110.objects.countries).features;
const known = new Set([...Object.values(CONTINENTS).flat(), 'Russia']);
for (const f of countries) if (!known.has(f.properties.name) && !SKIP.has(f.properties.name)) throw new Error(`No continent for ${f.properties.name}`);

const world = geoEqualEarth().fitWidth(W, { type: 'Sphere' });
const height = Math.round(world([0, -90])[1]);
const outline = geoPath(world).digits(0)({ type: 'Sphere' });
const shiftRussiaLon = (lon) => (lon < -100 ? lon + 360 : lon);

/** Russia split at 60°E: the west part is in Europe, the rest in Asia. */
function russiaPart(geom, west) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  const shifted = polys.map((p) => p.map((r) => r.map(([x, y]) => [shiftRussiaLon(x), y])));
  const half = west ? [[[-30, -90], [60, -90], [60, 90], [-30, 90], [-30, -90]]] : [[[60, -90], [200, -90], [200, 90], [60, 90], [60, -90]]];
  const cut = polygonClipping.intersection(shifted, half);
  // polygon-clipping winds outer rings anticlockwise; d3-geo wants them clockwise (else it fills the rest of the globe).
  return { type: 'MultiPolygon', coordinates: cut.map((p) => p.map((r) => r.map(([x, y]) => [x > 180 ? x - 360 : x, y]).reverse())) };
}

const continentPolys = Object.fromEntries(Object.keys(CONTINENTS).map((k) => [k, []]));
for (const f of countries) {
  const name = f.properties.name;
  if (SKIP.has(name)) continue;
  if (name === 'Russia') {
    continentPolys.europe.push(...projectRings(russiaPart(f.geometry, true), world));
    // The sliver of Chukotka past 180° would land at the far left of the map; leave it out.
    continentPolys.asia.push(...projectRings(russiaPart(f.geometry, false), world).filter((p) => p[0].some(([x]) => x > W * 0.4)));
    continue;
  }
  const cont = Object.keys(CONTINENTS).find((k) => CONTINENTS[k].includes(name));
  for (const poly of projectRings(f.geometry, world)) {
    // France's French Guiana lies in South America.
    const target = name === 'France' && poly[0][0][0] < W * 0.45 ? 'south-america' : cont;
    continentPolys[target].push(poly);
  }
}
const continents = Object.fromEntries(
  Object.entries(continentPolys).map(([k, polys]) => [k, entry(shape(polys, { tol: 1.4, minArea: 25 }))]),
);
const oceans = Object.fromEntries(Object.entries(geography.world.oceans).map(([k, o]) => [k, world(o.label).map(Math.round)]));

// ---------- Europe: the twelve largest countries ----------
const world50 = load('countries-50m.json');
const c50 = feature(world50, world50.objects.countries).features;
const frame = { type: 'MultiPoint', coordinates: [[-12, 35], [45, 35], [-12, 71.5], [45, 71.5], [15, 34.5], [15, 71.8], [-12, 53], [45, 53]] };
const europeProj = geoAzimuthalEqualArea().rotate([-15, -53]).fitWidth(W, frame);
const eH = Math.round(Math.max(...frame.coordinates.map((c) => europeProj(c)[1])));
const box = [[[0, 0], [W, 0], [W, eH], [0, eH], [0, 0]]];
const clipToFrame = (polys) => polys.flatMap((p) => polygonClipping.intersection(p, box));

/** Drop far-off parts (overseas France, Svalbard, Jan Mayen) so each country is its European mainland and nearby islands. */
const nearEurope = (poly) => poly[0].every(([x, y]) => x > -W * 0.2 && x < W * 1.2 && y > -eH * 0.2 && y < eH * 1.2);

const europe = {};
for (const [id, name] of Object.entries(EUROPE_NAMES)) {
  const f = c50.find((c) => c.properties.name === name);
  if (!f) throw new Error(`Missing ${name} in 50m data`);
  let polys = projectRings(f.geometry, europeProj).filter(nearEurope);
  if (id === 'norway') polys = polys.filter((p) => Math.min(...p[0].map((q) => q[1])) > europeProj([20, 74])[1]);
  europe[id] = entry(shape(clipToFrame(polys), { tol: 1.4, minArea: 30 }));
}
const others = c50.filter((c) => !Object.values(EUROPE_NAMES).includes(c.properties.name));
const otherPolys = clipToFrame(others.flatMap((f) => projectRings(f.geometry, europeProj)));
const land = toPath(shape(otherPolys, { tol: 1.6, minArea: 30 }));

// ---------- Write ----------
const json = (v) => JSON.stringify(v);
const lines = [
  '// Generated by scripts/world-shapes.mjs from Natural Earth (public domain) via the world-atlas package.',
  '// Do not edit by hand: change the script or src/content/en/geography.ts and re-run `bun scripts/world-shapes.mjs`.',
  "import type { ContinentId, EuropeCountryId, OceanId } from '~/content/geography.types';",
  '',
  'export interface ShapeData {',
  '  /** SVG path in map units (M/L/Z only, whole numbers). */',
  '  d: string;',
  '  /** Bounding box: x, y, width, height. */',
  '  box: readonly [number, number, number, number];',
  '  /** A point well inside the shape. */',
  '  at: readonly [number, number];',
  '}',
  '',
  `export const WORLD_MAP = {`,
  `  width: ${W},`,
  `  height: ${height},`,
  `  /** The edge of the globe in this projection. */`,
  `  outline: ${json(outline)},`,
  `  shapes: ${json(continents)} as Record<ContinentId, ShapeData>,`,
  `  /** Ocean label spots (projected from the content file). */`,
  `  oceans: ${json(oceans)} as Record<OceanId, readonly [number, number]>,`,
  `};`,
  '',
  `export const EUROPE_MAP = {`,
  `  width: ${W},`,
  `  height: ${eH},`,
  `  /** All other land in the frame, as one background shape. */`,
  `  land: ${json(land)},`,
  `  shapes: ${json(europe)} as Record<EuropeCountryId, ShapeData>,`,
  `};`,
  '',
];
writeFileSync(OUT, lines.join('\n'));
console.log(`wrote ${OUT.pathname}: ${(lines.join('\n').length / 1024).toFixed(1)} kB`);
