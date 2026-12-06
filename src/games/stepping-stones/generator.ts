import { createRng, type Level, type Rng } from '~/lib/rng';

export type OpKind = '+' | '-' | '×' | '÷';
export interface Op {
  kind: OpKind;
  n: number;
}
export interface StonePuzzle {
  /** 'route': pick one stone per layer. 'start': the start is hidden; one fixed route; pick the start. */
  mode: 'route' | 'start';
  start: number;
  target: number;
  /** Layers from the first hop to the last. */
  layers: Op[][];
  /** The one route (stone index per layer) that lands on the target. */
  route: number[];
  /** start mode: three possible starts, all safe on the route. */
  starts?: number[];
  max: number;
}
export interface StoneState {
  picks: (number | null)[];
  tried: number[];
  pickedStart: number | null;
}
export type StoneHint = { kind: 'stone'; layer: number; stone: number } | { kind: 'eliminate'; start: number };

export function apply(v: number, op: Op): number {
  switch (op.kind) {
    case '+': return v + op.n;
    case '-': return v - op.n;
    case '×': return v * op.n;
    case '÷': return v / op.n;
  }
}
const ok = (v: number, max: number) => Number.isInteger(v) && v >= 0 && v <= max;

/** Every total reachable after each layer; null if any route goes below 0, above max or into fractions. */
export function reachable(start: number, layers: Op[][], max: number): Set<number>[] | null {
  const out: Set<number>[] = [new Set([start])];
  for (const layer of layers) {
    const next = new Set<number>();
    for (const v of out[out.length - 1]!)
      for (const op of layer) {
        const w = apply(v, op);
        if (!ok(w, max)) return null;
        next.add(w);
      }
    out.push(next);
  }
  return out;
}

/** All routes (stone index per layer) from start that land on target. */
export function routesTo(start: number, layers: Op[][], target: number): number[][] {
  const res: number[][] = [];
  const go = (i: number, v: number, path: number[]) => {
    if (i === layers.length) {
      if (v === target) res.push(path);
      return;
    }
    layers[i]!.forEach((op, j) => go(i + 1, apply(v, op), [...path, j]));
  };
  go(0, start, []);
  return res;
}

/** Totals along a partly built route (stops at the first unpicked layer). */
export function totals(p: StonePuzzle, picks: (number | null)[], start = p.start): number[] {
  const out = [start];
  for (let i = 0; i < p.layers.length && picks[i] !== null && picks[i] !== undefined; i++) out.push(apply(out[out.length - 1]!, p.layers[i]![picks[i]!]!));
  return out;
}

export const initialState = (p: StonePuzzle): StoneState => ({ picks: p.layers.map(() => null), tried: [], pickedStart: null });

export function isSolved(p: StonePuzzle, s: StoneState): boolean {
  if (p.mode === 'start') return s.pickedStart === p.start;
  const t = totals(p, s.picks);
  return t.length === p.layers.length + 1 && t[t.length - 1] === p.target;
}

export function nextSafeMove(p: StonePuzzle, s: StoneState): StoneHint | null {
  if (isSolved(p, s)) return null;
  if (p.mode === 'start') {
    const wrong = p.starts!.filter((x) => x !== p.start && !s.tried.includes(x));
    return wrong.length >= 2 ? { kind: 'eliminate', start: wrong[0]! } : null;
  }
  const layer = p.route.findIndex((r, i) => s.picks[i] !== r);
  return layer < 0 ? null : { kind: 'stone', layer, stone: p.route[layer]! };
}

function randomOp(rng: Rng, kinds: OpKind[], small: boolean): Op {
  const kind = rng.pick(kinds);
  if (kind === '×') return { kind, n: rng.int(2, small ? 3 : 4) };
  if (kind === '÷') return { kind, n: rng.pick([2, 2, 3]) };
  return { kind, n: rng.int(1, small ? 6 : 12) };
}

export function generate(level: Level, seed: number): StonePuzzle {
  const rng = createRng(seed);
  const max = level === 1 ? 20 : 100;
  const kinds: OpKind[] = level === 1 ? ['+', '-'] : level === 2 ? ['+', '-', '×'] : ['+', '-', '×', '÷'];
  const hidden = level === 3 && rng.chance(0.35);
  for (;;) {
    const nLayers = level === 1 ? 2 : level === 2 ? 3 : rng.int(3, 4);
    const width = hidden ? 1 : level === 1 ? 2 : level === 2 ? rng.int(2, 3) : 3;
    const start = rng.int(level === 1 ? 2 : 3, level === 1 ? 12 : 30);
    const layers = Array.from({ length: nLayers }, () => {
      const ops: Op[] = [];
      while (ops.length < width) {
        const op = randomOp(rng, kinds, level === 1);
        if (!ops.some((o) => o.kind === op.kind && o.n === op.n)) ops.push(op);
      }
      return ops;
    });
    if (!reachable(start, layers, max)) continue;
    const route = layers.map((l) => rng.int(0, l.length - 1));
    let v = start;
    route.forEach((j, i) => (v = apply(v, layers[i]![j]!)));
    if (v === start) continue;
    if (routesTo(start, layers, v).length !== 1) continue;
    if (!hidden) return { mode: 'route', start, target: v, layers, route, max };
    // Hidden start: three safe starting numbers, only one of which lands on the target.
    const near = rng.shuffle([start - 2, start - 1, start + 1, start + 2, start + 3]).filter((x) => x >= 0 && reachable(x, layers, max) && routesTo(x, layers, v).length === 0);
    if (near.length < 2) continue;
    return { mode: 'start', start, target: v, layers, route, max, starts: rng.shuffle([start, near[0]!, near[1]!]) };
  }
}
