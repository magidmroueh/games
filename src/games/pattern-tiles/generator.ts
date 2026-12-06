/** Pattern tiles has no puzzles. These pure helpers handle the tile, its repeats and saved designs. */
import { PALETTE } from '../pixel-quilt/palette';

/** The tile is N × N cells. */
export const N = 4;
/** The wallpaper shows TILES × TILES copies of the tile (even, so every repeat pattern closes). */
export const TILES = 4;
export const SHAPES = ['square', 'dot', 'corner', 'arch'] as const;
export type Shape = (typeof SHAPES)[number];
export const MODES = ['plain', 'mirror', 'turn'] as const;
export type Mode = (typeof MODES)[number];
export const SAVED_MAX = 12;

/** One painted cell: shape index, colour number (1-based into PALETTE), quarter turns 0–3. */
export type Cell = [shape: number, colour: number, turn: number];
export type Tile = (Cell | null)[];

export const emptyTile = (): Tile => Array.from({ length: N * N }, () => null);
export const isBlank = (t: Tile) => t.every((c) => c === null);

export function paint(t: Tile, i: number, cell: Cell | null): Tile {
  const old = t[i];
  if (old === cell || (old && cell && old.every((v, k) => v === cell[k]))) return t;
  return t.map((c, j) => (j === i ? cell : c));
}

/**
 * Where copy (tx, ty) of the tile sits in the wallpaper, as an SVG matrix [a, b, c, d, e, f]
 * (x' = a·x + c·y + e, y' = b·x + d·y + f) for tile-local points in a tile of size s.
 * - plain: every copy the same.
 * - mirror: every other column is flipped left–right, every other row top–bottom.
 * - turn: in each 2 × 2 block the copies turn 0, 90, 180 and 270 degrees around the block's
 *   middle, like a pinwheel.
 */
export function tileMatrix(mode: Mode, tx: number, ty: number, s: number): number[] {
  let a = 1, b = 0, c = 0, d = 1;
  if (mode === 'mirror') {
    a = tx % 2 ? -1 : 1;
    d = ty % 2 ? -1 : 1;
  } else if (mode === 'turn') {
    const k = [[0, 1], [3, 2]][ty % 2]![tx % 2]!;
    const turns: [number, number, number, number][] = [[1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1], [0, -1, 1, 0]];
    [a, b, c, d] = turns[k]!;
  }
  const h = s / 2;
  return [a, b, c, d, tx * s + h - (a * h + c * h), ty * s + h - (b * h + d * h)];
}

export const applyMatrix = (m: number[], x: number, y: number): [number, number] => [m[0]! * x + m[2]! * y + m[4]!, m[1]! * x + m[3]! * y + m[5]!];

/** Which tile cell shows at local cell (r, c) of copy (tx, ty). */
export function sourceCell(mode: Mode, tx: number, ty: number, r: number, c: number): [number, number] {
  const m = tileMatrix(mode, tx, ty, N);
  // The matrix is a pure flip/turn, so its inverse is its transpose.
  const x = tx * N + c + 0.5 - m[4]!, y = ty * N + r + 0.5 - m[5]!;
  const sx = m[0]! * x + m[1]! * y, sy = m[2]! * x + m[3]! * y;
  return [Math.floor(sy), Math.floor(sx)];
}

// ---- Saved designs ----

export interface Design {
  id: number;
  tile: Tile;
  mode: Mode;
}

export function addDesign(list: Design[], tile: Tile, mode: Mode, id: number): Design[] {
  if (isBlank(tile)) return list;
  return [{ id, tile: tile.map((c) => (c ? [...c] as Cell : null)), mode }, ...list].slice(0, SAVED_MAX);
}

const isInt = (v: unknown, lo: number, hi: number) => Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi;

function cleanCell(raw: unknown): Cell | null | undefined {
  if (raw === null) return null;
  if (!Array.isArray(raw) || raw.length !== 3) return undefined;
  const [s, c, t] = raw;
  if (!isInt(s, 0, SHAPES.length - 1) || !isInt(c, 1, PALETTE.length) || !isInt(t, 0, 3)) return undefined;
  return [s, c, t];
}

/** Saved designs as read from storage: anything malformed is dropped, never crashes the page. */
export function cleanDesigns(raw: unknown): Design[] {
  if (!Array.isArray(raw)) return [];
  const out: Design[] = [];
  for (const d of raw) {
    if (!d || typeof d !== 'object') continue;
    const { id, tile, mode } = d as Partial<Design>;
    if (!Array.isArray(tile) || tile.length !== N * N || !(MODES as readonly unknown[]).includes(mode)) continue;
    const cells = tile.map(cleanCell);
    if (cells.some((c) => c === undefined)) continue;
    const clean = cells as Tile;
    if (isBlank(clean)) continue;
    const safeId = typeof id === 'number' && Number.isFinite(id) ? id : out.length;
    if (out.some((o) => o.id === safeId)) continue;
    out.push({ id: safeId, tile: clean, mode: mode! });
  }
  return out.slice(0, SAVED_MAX);
}
