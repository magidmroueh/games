import { createRng, type Level } from '~/lib/rng';
import {
  CONTINENT_IDS, EUROPE_COUNTRY_IDS, OCEAN_IDS, type ContinentId, type EuropeCountryId, type OceanId,
} from '~/content/geography.types';
import { EUROPE_MAP, WORLD_MAP, type ShapeData } from './shapes';

export type Piece =
  | { kind: 'continent'; id: ContinentId }
  | { kind: 'ocean'; id: OceanId }
  | { kind: 'country'; id: EuropeCountryId };

export const pieceKey = (p: Piece) => `${p.kind}:${p.id}`;

export interface WorldPuzzle {
  map: 'world' | 'europe';
  /** Pieces waiting in the tray, in tray order. */
  tray: Piece[];
  /** Ocean labels shown on the map (L2 only): placed ones and ones still to place. */
  oceans: OceanId[];
}

/** Size of an ocean label spot on the world map, in map units. */
export const OCEAN_SPOT = { w: 190, h: 52 } as const;

type Ring = [number, number][];
const ringCache = new Map<string, Ring[]>();

/** Rings of a generated path (M/L/Z with whole numbers only). */
export function rings(d: string): Ring[] {
  const hit = ringCache.get(d);
  if (hit) return hit;
  const out = d
    .split('Z')
    .filter(Boolean)
    .map((part) =>
      part
        .slice(1)
        .split('L')
        .map((pt) => pt.split(' ').map(Number) as [number, number]),
    );
  ringCache.set(d, out);
  return out;
}

function inside(rs: Ring[], x: number, y: number): boolean {
  let c = false;
  for (const r of rs)
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i]!;
      const [xj, yj] = r[j]!;
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
  return c;
}

function edgeDistance(rs: Ring[], x: number, y: number): number {
  let best = Infinity;
  for (const r of rs)
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [ax, ay] = r[j]!;
      const [bx, by] = r[i]!;
      const dx = bx - ax;
      const dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    }
  return best;
}

export function shapeOf(p: Piece): ShapeData | null {
  if (p.kind === 'continent') return WORLD_MAP.shapes[p.id];
  if (p.kind === 'country') return EUROPE_MAP.shapes[p.id];
  return null;
}

/**
 * The part of each map shown on screen (x, y, width, height). The world view leaves room
 * above the top edge for the Arctic Ocean label.
 */
export const VIEW = {
  world: [0, -34, WORLD_MAP.width, WORLD_MAP.height + 40],
  europe: [0, 0, EUROPE_MAP.width, EUROPE_MAP.height],
} as const;

/** The ocean label spot as x, y, width, height. */
export function oceanSpot(id: OceanId): [number, number, number, number] {
  const [cx, cy] = WORLD_MAP.oceans[id];
  return [cx - OCEAN_SPOT.w / 2, cy - OCEAN_SPOT.h / 2, OCEAN_SPOT.w, OCEAN_SPOT.h];
}

/** A point where the piece certainly belongs (used for tests and as the label point). */
export function homePoint(p: Piece): [number, number] {
  if (p.kind === 'ocean') {
    const [x, y, w, h] = oceanSpot(p.id);
    return [x + w / 2, y + h / 2];
  }
  return [...shapeOf(p)!.at];
}

/** The land shape (continent or country) under a point, if any. */
export function landAt(map: WorldPuzzle['map'], x: number, y: number): string | null {
  const shapes: Record<string, ShapeData> = map === 'world' ? WORLD_MAP.shapes : EUROPE_MAP.shapes;
  for (const [id, s] of Object.entries(shapes)) {
    const [bx, by, bw, bh] = s.box;
    if (x >= bx && y >= by && x <= bx + bw && y <= by + bh && inside(rings(s.d), x, y)) return id;
  }
  return null;
}

/**
 * Does a piece dropped at (x, y) in map units belong there? A land piece snaps in when the point
 * is on its own outline, or in the sea within `radius` of it (never on another land). An ocean
 * label snaps in on or within `radius` of its spot. A piece only ever fits its own place.
 */
export function fitsAt(p: Piece, x: number, y: number, radius: number): boolean {
  if (p.kind === 'ocean') {
    const [sx, sy, w, h] = oceanSpot(p.id);
    const dx = Math.max(sx - x, 0, x - (sx + w));
    const dy = Math.max(sy - y, 0, y - (sy + h));
    return Math.hypot(dx, dy) <= radius;
  }
  const own = rings(shapeOf(p)!.d);
  if (inside(own, x, y)) return true;
  // On a neighbour's land only a near miss along the shared border still counts.
  const onOther = landAt(p.kind === 'continent' ? 'world' : 'europe', x, y) !== null;
  return edgeDistance(own, x, y) <= (onOther ? radius / 3 : radius);
}

const continents = (ids: readonly ContinentId[]): Piece[] => ids.map((id) => ({ kind: 'continent', id }));

export function generate(level: Level, seed: number): WorldPuzzle {
  const rng = createRng(seed);
  if (level === 1) return { map: 'world', tray: continents(rng.shuffle(CONTINENT_IDS).slice(0, 3)), oceans: [] };
  if (level === 2) {
    const land = continents(rng.shuffle(CONTINENT_IDS).slice(0, 2));
    const sea: Piece[] = rng.shuffle(OCEAN_IDS).slice(0, 3).map((id) => ({ kind: 'ocean', id }));
    return { map: 'world', tray: rng.shuffle([...land, ...sea]), oceans: [...OCEAN_IDS] };
  }
  const countries: Piece[] = rng.shuffle(EUROPE_COUNTRY_IDS).slice(0, 4).map((id) => ({ kind: 'country', id }));
  return { map: 'europe', tray: countries, oceans: [] };
}

/** Every place on this puzzle's map, for drawing: shapes first, then ocean spots. */
export function places(p: WorldPuzzle): Piece[] {
  const land: Piece[] = p.map === 'world' ? continents(CONTINENT_IDS) : EUROPE_COUNTRY_IDS.map((id) => ({ kind: 'country', id }));
  return [...land, ...p.oceans.map((id): Piece => ({ kind: 'ocean', id }))];
}
