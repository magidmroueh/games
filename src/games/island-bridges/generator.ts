import { createRng, type Level } from '~/lib/rng';

export interface Island {
  r: number;
  c: number;
  need: number;
}
/** A possible bridge: two islands in a straight line with nothing between them. */
export interface Edge {
  a: number;
  b: number;
  horizontal: boolean;
}
export interface BridgePuzzle {
  size: number;
  islands: Island[];
  edges: Edge[];
  /** Pairs of edge indexes that would cross. */
  crossings: [number, number][];
  maxBridges: 1 | 2;
  mustConnect: boolean;
  /** Bridges per edge in the one solution. */
  solution: number[];
}
export type Bridges = number[];

const DIRS = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
] as const;

/** Every possible bridge between nearest islands, and which of them cross. */
export function candidateEdges(size: number, islands: Pick<Island, 'r' | 'c'>[]) {
  const at = new Map(islands.map((s, i) => [s.r * size + s.c, i]));
  const edges: Edge[] = [];
  islands.forEach((s, a) => {
    for (const [dr, dc] of [DIRS[0], DIRS[1]]) {
      for (let k = 1; ; k++) {
        const r = s.r + dr * k, c = s.c + dc * k;
        if (r >= size || c >= size) break;
        const b = at.get(r * size + c);
        if (b !== undefined) {
          edges.push({ a, b, horizontal: dr === 0 });
          break;
        }
      }
    }
  });
  const crossings: [number, number][] = [];
  edges.forEach((e, i) =>
    edges.forEach((f, j) => {
      if (j <= i || e.horizontal === f.horizontal) return;
      const [h, v] = e.horizontal ? [e, f] : [f, e];
      const row = islands[h.a]!.r, col = islands[v.a]!.c;
      const c1 = Math.min(islands[h.a]!.c, islands[h.b]!.c), c2 = Math.max(islands[h.a]!.c, islands[h.b]!.c);
      const r1 = Math.min(islands[v.a]!.r, islands[v.b]!.r), r2 = Math.max(islands[v.a]!.r, islands[v.b]!.r);
      if (col > c1 && col < c2 && row > r1 && row < r2) crossings.push([i, j]);
    }),
  );
  return { edges, crossings };
}

export const sums = (p: Pick<BridgePuzzle, 'islands' | 'edges'>, bridges: Bridges) => {
  const out = p.islands.map(() => 0);
  p.edges.forEach((e, i) => {
    out[e.a]! += bridges[i] ?? 0;
    out[e.b]! += bridges[i] ?? 0;
  });
  return out;
};

export function connected(p: Pick<BridgePuzzle, 'islands' | 'edges'>, bridges: Bridges): boolean {
  const seen = new Set([0]);
  const stack = [0];
  while (stack.length) {
    const x = stack.pop()!;
    p.edges.forEach((e, i) => {
      if (!bridges[i]) return;
      const y = e.a === x ? e.b : e.b === x ? e.a : -1;
      if (y >= 0 && !seen.has(y)) {
        seen.add(y);
        stack.push(y);
      }
    });
  }
  return seen.size === p.islands.length;
}

/** Would giving edge `i` a bridge cross a bridge already built? */
export const wouldCross = (p: Pick<BridgePuzzle, 'crossings'>, bridges: Bridges, i: number) =>
  p.crossings.some(([x, y]) => (x === i && bridges[y]) || (y === i && bridges[x]));

export function isSolved(p: BridgePuzzle, bridges: Bridges): boolean {
  if (p.crossings.some(([x, y]) => bridges[x] && bridges[y])) return false;
  if (!sums(p, bridges).every((s, i) => s === p.islands[i]!.need)) return false;
  return !p.mustConnect || connected(p, bridges);
}

/** Count solutions up to `limit` (backtracking with island-capacity pruning). */
export function countSolutions(p: Omit<BridgePuzzle, 'solution'>, limit = 2, found?: Bridges[]): number {
  const n = p.edges.length;
  const vals: number[] = new Array(n).fill(-1);
  const inc = p.islands.map((_, k) => p.edges.map((e, i) => (e.a === k || e.b === k ? i : -1)).filter((i) => i >= 0));
  const crossOf = p.edges.map((_, i) => p.crossings.flatMap(([x, y]) => (x === i ? [y] : y === i ? [x] : [])));
  let count = 0;
  const feasible = () =>
    p.islands.every((s, k) => {
      let have = 0, can = 0;
      for (const i of inc[k]!) {
        if (vals[i]! >= 0) have += vals[i]!;
        else if (!crossOf[i]!.some((j) => vals[j]! > 0)) can += p.maxBridges;
      }
      return have <= s.need && have + can >= s.need;
    });
  const go = (i: number) => {
    if (count >= limit) return;
    if (i === n) {
      const b = vals.slice();
      if (sums(p, b).every((s, k) => s === p.islands[k]!.need) && (!p.mustConnect || connected(p, b))) {
        count++;
        found?.push(b);
      }
      return;
    }
    for (let v = 0; v <= p.maxBridges; v++) {
      if (v > 0 && crossOf[i]!.some((j) => vals[j]! > 0)) break;
      vals[i] = v;
      if (feasible()) go(i + 1);
      if (count >= limit) break;
    }
    vals[i] = -1;
  };
  go(0);
  return count;
}

/** One safe move: an edge whose bridges differ from the solution, and how many it should have. */
export function nextSafeMove(p: BridgePuzzle, bridges: Bridges): { edge: number; value: number } | null {
  // Fix a bridge that shouldn't be there first if it blocks a needed one, otherwise build what's missing.
  const order = p.edges.map((_, i) => i).sort((x, y) => {
    const blockX = (bridges[x] ?? 0) > p.solution[x]! && p.crossings.some(([a, b]) => (a === x && p.solution[b]) || (b === x && p.solution[a])) ? 0 : 1;
    const blockY = (bridges[y] ?? 0) > p.solution[y]! && p.crossings.some(([a, b]) => (a === y && p.solution[b]) || (b === y && p.solution[a])) ? 0 : 1;
    return blockX - blockY;
  });
  for (const i of order) {
    if ((bridges[i] ?? 0) === p.solution[i]) continue;
    // adding next to a crossing bridge isn't possible yet: suggest removing the blocker instead
    if (p.solution[i]! > (bridges[i] ?? 0) && wouldCross(p, bridges, i)) continue;
    return { edge: i, value: p.solution[i]! };
  }
  return null;
}

export function generate(level: Level, seed: number): BridgePuzzle {
  const rng = createRng(seed);
  const size = level === 1 ? 5 : level === 2 ? 6 : 7;
  const [lo, hi] = level === 1 ? [4, 5] : level === 2 ? [6, 7] : [8, 10];
  const maxBridges = level === 1 ? 1 : 2;
  const mustConnect = level === 3;
  for (;;) {
    const want = rng.int(lo, hi);
    const islands: { r: number; c: number }[] = [{ r: rng.int(0, size - 1), c: rng.int(0, size - 1) }];
    const built: { a: number; b: number; v: number }[] = [];
    const used = new Set<number>(); // water cells under bridges
    const near = (r: number, c: number) => islands.some((s) => Math.abs(s.r - r) <= 1 && Math.abs(s.c - c) <= 1);
    for (let tries = 0; islands.length < want && tries < 400; tries++) {
      const a = rng.int(0, islands.length - 1);
      const [dr, dc] = rng.pick(DIRS);
      const len = rng.int(2, size - 1);
      const r = islands[a]!.r + dr * len, c = islands[a]!.c + dc * len;
      if (r < 0 || c < 0 || r >= size || c >= size || near(r, c) || used.has(r * size + c)) continue;
      const path: number[] = [];
      let blocked = false;
      for (let k = 1; k < len; k++) {
        const pr = islands[a]!.r + dr * k, pc = islands[a]!.c + dc * k;
        if (islands.some((s) => s.r === pr && s.c === pc) || used.has(pr * size + pc)) blocked = true;
        path.push(pr * size + pc);
      }
      if (blocked) continue;
      path.forEach((x) => used.add(x));
      islands.push({ r, c });
      built.push({ a, b: islands.length - 1, v: maxBridges === 1 ? 1 : rng.pick([1, 1, 2]) });
    }
    if (islands.length !== want) continue;
    const { edges, crossings } = candidateEdges(size, islands);
    const solution = edges.map((e) => built.find((x) => (x.a === e.a && x.b === e.b) || (x.a === e.b && x.b === e.a))?.v ?? 0);
    if (solution.reduce((s, v) => s + v, 0) !== built.reduce((s, x) => s + x.v, 0)) continue; // a bridge wasn't a nearest pair
    const need = sums({ islands: islands.map((s) => ({ ...s, need: 0 })), edges }, solution);
    const base = { size, islands: islands.map((s, i) => ({ ...s, need: need[i]! })), edges, crossings, maxBridges, mustConnect } as const;
    if (countSolutions(base) !== 1) continue;
    return { ...base, solution };
  }
}
