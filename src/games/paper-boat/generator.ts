import { createRng, type Level } from '~/lib/rng';

export type Dir = 'up' | 'down' | 'left' | 'right';
export type Tile = Dir | 'repeat';
export interface Cell {
  x: number;
  y: number;
}

export interface BoatPuzzle {
  size: number;
  start: Cell;
  flag: Cell;
  pads: Cell[];
  /** How many tiles fit in the plan. */
  slots: number;
  allowRepeat: boolean;
  /** Fewest plain moves needed (breadth-first search). */
  shortest: number;
}

export const DELTA: Record<Dir, Cell> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;

/** Turn a plan into single moves. "repeat" does everything before it once more (a tiny loop). */
export function expand(plan: Tile[]): Dir[] {
  const moves: Dir[] = [];
  for (const t of plan) {
    if (t === 'repeat') moves.push(...moves);
    else moves.push(t);
  }
  return moves;
}

export type StepResult = { cell: Cell; ok: true } | { cell: Cell; ok: false };

/** Sail the plan. Returns every cell visited; stops at a bump (edge or lily pad). */
export function sail(p: BoatPuzzle, plan: Tile[]): { path: Cell[]; bumped: boolean; arrived: boolean } {
  const path: Cell[] = [p.start];
  let at = p.start;
  for (const d of expand(plan)) {
    const next = { x: at.x + DELTA[d].x, y: at.y + DELTA[d].y };
    const off = next.x < 0 || next.y < 0 || next.x >= p.size || next.y >= p.size;
    if (off || p.pads.some((c) => same(c, next))) return { path, bumped: true, arrived: false };
    at = next;
    path.push(at);
    if (same(at, p.flag)) return { path, bumped: false, arrived: true };
  }
  return { path, bumped: false, arrived: false };
}

export function shortestPath(size: number, start: Cell, flag: Cell, pads: Cell[]): Dir[] | null {
  const key = (c: Cell) => `${c.x},${c.y}`;
  const prev = new Map<string, { from: Cell; d: Dir } | null>([[key(start), null]]);
  const queue = [start];
  while (queue.length) {
    const c = queue.shift()!;
    if (same(c, flag)) {
      const out: Dir[] = [];
      let k = key(c);
      for (let s = prev.get(k); s; s = prev.get(k)) {
        out.unshift(s.d);
        k = key(s.from);
      }
      return out;
    }
    for (const d of ['up', 'down', 'left', 'right'] as Dir[]) {
      const n = { x: c.x + DELTA[d].x, y: c.y + DELTA[d].y };
      if (n.x < 0 || n.y < 0 || n.x >= size || n.y >= size) continue;
      if (pads.some((p) => same(p, n)) || prev.has(key(n))) continue;
      prev.set(key(n), { from: c, d });
      queue.push(n);
    }
  }
  return null;
}

const RANGE: Record<Level, [number, number]> = { 1: [2, 4], 2: [4, 7], 3: [5, 8] };

export function generate(level: Level, seed: number): BoatPuzzle {
  const rng = createRng(seed);
  const size = level === 1 ? 3 : 5;
  const [lo, hi] = RANGE[level];
  for (let attempt = 0; attempt < 400; attempt++) {
    const start = { x: rng.int(0, size - 1), y: rng.int(0, size - 1) };
    const flag = { x: rng.int(0, size - 1), y: rng.int(0, size - 1) };
    if (same(start, flag)) continue;
    const pads: Cell[] = [];
    const padCount = level === 1 ? 0 : rng.int(3, 5);
    while (pads.length < padCount) {
      const c = { x: rng.int(0, size - 1), y: rng.int(0, size - 1) };
      if (!same(c, start) && !same(c, flag) && !pads.some((p) => same(p, c))) pads.push(c);
    }
    const path = shortestPath(size, start, flag, pads);
    if (path && path.length >= lo && path.length <= hi) {
      return { size, start, flag, pads, slots: level === 1 ? 4 : 8, allowRepeat: level === 3, shortest: path.length };
    }
  }
  return { size: 3, start: { x: 0, y: 0 }, flag: { x: 2, y: 0 }, pads: [], slots: 4, allowRepeat: level === 3, shortest: 2 };
}
