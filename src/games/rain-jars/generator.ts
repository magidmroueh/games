import { createRng, type Level } from '~/lib/rng';

/** Level 1: one jar, fill to a marked line, one drop at a time. */
export interface LinePuzzle {
  kind: 'line';
  capacity: number;
  mark: number;
  start: number;
}

/** Levels 2–3: two jars, fill / empty / pour until one jar holds `target`. */
export interface PourPuzzle {
  kind: 'pour';
  capacities: [number, number];
  target: number;
  /** Fewest moves needed (from a breadth-first search). */
  minMoves: number;
}

export type JarPuzzle = LinePuzzle | PourPuzzle;
export type JarState = [number, number];
export type Move =
  | { type: 'fill'; jar: 0 | 1 }
  | { type: 'empty'; jar: 0 | 1 }
  | { type: 'pour'; from: 0 | 1; to: 0 | 1 };

export function applyMove(state: JarState, caps: [number, number], move: Move): JarState {
  const next: JarState = [state[0], state[1]];
  if (move.type === 'fill') next[move.jar] = caps[move.jar];
  else if (move.type === 'empty') next[move.jar] = 0;
  else {
    const amount = Math.min(next[move.from], caps[move.to] - next[move.to]);
    next[move.from] -= amount;
    next[move.to] += amount;
  }
  return next;
}

const ALL_MOVES: Move[] = [
  { type: 'fill', jar: 0 },
  { type: 'fill', jar: 1 },
  { type: 'empty', jar: 0 },
  { type: 'empty', jar: 1 },
  { type: 'pour', from: 0, to: 1 },
  { type: 'pour', from: 1, to: 0 },
];

export const isGoal = (s: JarState, target: number) => s[0] === target || s[1] === target;

/** Breadth-first search from empty jars. Returns the shortest list of moves, or null. */
export function solve(caps: [number, number], target: number): Move[] | null {
  const key = (s: JarState) => `${s[0]},${s[1]}`;
  const start: JarState = [0, 0];
  const prev = new Map<string, { from: string; move: Move } | null>([[key(start), null]]);
  const queue: JarState[] = [start];
  while (queue.length) {
    const s = queue.shift()!;
    if (isGoal(s, target)) {
      const path: Move[] = [];
      let k = key(s);
      for (let step = prev.get(k); step; step = prev.get(k)) {
        path.unshift(step.move);
        k = step.from;
      }
      return path;
    }
    for (const mv of ALL_MOVES) {
      const n = applyMove(s, caps, mv);
      if (!prev.has(key(n))) {
        prev.set(key(n), { from: key(s), move: mv });
        queue.push(n);
      }
    }
  }
  return null;
}

export const MOVE_RANGE: Record<2 | 3, [number, number]> = { 2: [2, 3], 3: [4, 8] };

export function generate(level: Level, seed: number): JarPuzzle {
  const rng = createRng(seed);
  if (level === 1) {
    const capacity = rng.int(6, 10);
    const mark = rng.int(2, capacity - 1);
    const start = rng.chance(0.25) ? Math.min(capacity, mark + rng.int(1, 2)) : 0;
    return { kind: 'line', capacity, mark, start };
  }
  const [lo, hi] = MOVE_RANGE[level];
  // Search deterministically from the seed until a puzzle with the right difficulty appears.
  for (let attempt = 0; attempt < 500; attempt++) {
    const big = level === 2 ? rng.int(4, 9) : rng.int(5, 11);
    const small = rng.int(2, big - 1);
    const caps: [number, number] = rng.chance(0.5) ? [big, small] : [small, big];
    const target = rng.int(1, big - 1);
    if (target === small) continue;
    const path = solve(caps, target);
    if (path && path.length >= lo && path.length <= hi) {
      return { kind: 'pour', capacities: caps, target, minMoves: path.length };
    }
  }
  // Classic fallbacks that are known to work.
  return level === 2
    ? { kind: 'pour', capacities: [5, 3], target: 2, minMoves: 2 }
    : { kind: 'pour', capacities: [5, 3], target: 4, minMoves: 6 };
}
