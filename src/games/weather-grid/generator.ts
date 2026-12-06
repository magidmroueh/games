import { createRng, type Level, type Rng } from '~/lib/rng';

/** A picture sudoku. Values 1..n are weather symbols; 0 is an empty cell. */
export interface GridPuzzle {
  n: 4 | 6;
  boxRows: number;
  boxCols: number;
  /** Starting cells: 0 = empty, otherwise a fixed given. */
  givens: number[];
  solution: number[];
}
export type Cells = number[];
export interface GridMove {
  cell: number;
  value: number;
}

const peersCache = new Map<string, number[][]>();
/** Every other cell in the same row, column or box. */
export function peers(n: number, boxRows: number, boxCols: number): number[][] {
  const k = `${n}:${boxRows}:${boxCols}`;
  const hit = peersCache.get(k);
  if (hit) return hit;
  const out: number[][] = [];
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n), c = i % n;
    const set = new Set<number>();
    for (let j = 0; j < n; j++) {
      set.add(r * n + j);
      set.add(j * n + c);
    }
    const br = r - (r % boxRows), bc = c - (c % boxCols);
    for (let y = br; y < br + boxRows; y++) for (let x = bc; x < bc + boxCols; x++) set.add(y * n + x);
    set.delete(i);
    out.push([...set]);
  }
  peersCache.set(k, out);
  return out;
}

const candidates = (cells: Cells, i: number, n: number, pr: number[][]) => {
  const used = new Set(pr[i]!.map((j) => cells[j]));
  return Array.from({ length: n }, (_, v) => v + 1).filter((v) => !used.has(v));
};

/** Count solutions up to `limit` (backtracking, most-constrained cell first). */
export function countSolutions(p: Pick<GridPuzzle, 'n' | 'boxRows' | 'boxCols'>, cells: Cells, limit = 2): number {
  const pr = peers(p.n, p.boxRows, p.boxCols);
  const g = cells.slice();
  let count = 0;
  const go = (): void => {
    if (count >= limit) return;
    let best = -1, bestC: number[] = [];
    for (let i = 0; i < g.length; i++) {
      if (g[i]) continue;
      const c = candidates(g, i, p.n, pr);
      if (c.length === 0) return;
      if (best < 0 || c.length < bestC.length) [best, bestC] = [i, c];
      if (c.length === 1) break;
    }
    if (best < 0) {
      count++;
      return;
    }
    for (const v of bestC) {
      g[best] = v;
      go();
      g[best] = 0;
      if (count >= limit) return;
    }
  };
  go();
  return count;
}

/** Fill cells that have only one possible symbol, again and again. True if that alone finishes the grid. */
export function solvableBySingles(p: Pick<GridPuzzle, 'n' | 'boxRows' | 'boxCols'>, cells: Cells): boolean {
  const pr = peers(p.n, p.boxRows, p.boxCols);
  const g = cells.slice();
  for (;;) {
    let progress = false;
    for (let i = 0; i < g.length; i++) {
      if (g[i]) continue;
      const c = candidates(g, i, p.n, pr);
      if (c.length === 1) {
        g[i] = c[0]!;
        progress = true;
      }
    }
    if (!progress) return g.every(Boolean);
  }
}

function fullGrid(rng: Rng, n: number, boxRows: number, boxCols: number): Cells {
  const pr = peers(n, boxRows, boxCols);
  const g = new Array<number>(n * n).fill(0);
  const go = (i: number): boolean => {
    if (i === g.length) return true;
    for (const v of rng.shuffle(candidates(g, i, n, pr))) {
      g[i] = v;
      if (go(i + 1)) return true;
    }
    g[i] = 0;
    return false;
  };
  go(0);
  return g;
}

/** Duplicate cells (same symbol twice in a row, column or box). */
export function conflicts(p: GridPuzzle, cells: Cells): Set<number> {
  const pr = peers(p.n, p.boxRows, p.boxCols);
  const out = new Set<number>();
  cells.forEach((v, i) => {
    if (v && pr[i]!.some((j) => cells[j] === v)) out.add(i);
  });
  return out;
}

export const isSolved = (p: GridPuzzle, cells: Cells) => cells.every((v, i) => v === p.solution[i]);

/**
 * One safe move: a cell that is still empty (preferring one with a single possible symbol),
 * or failing that a cell holding the wrong symbol, set to its symbol in the (unique) solution.
 */
export function nextSafeMove(p: GridPuzzle, cells: Cells): GridMove | null {
  const pr = peers(p.n, p.boxRows, p.boxCols);
  const correct = cells.map((v, i) => (v === p.solution[i] ? v : 0));
  const empty = cells.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
  const single = empty.find((i) => candidates(correct, i, p.n, pr).length === 1);
  const cell = single ?? empty[0] ?? cells.findIndex((v, i) => v !== p.solution[i]);
  return cell === undefined || cell < 0 ? null : { cell, value: p.solution[cell]! };
}

export function generate(level: Level, seed: number): GridPuzzle {
  const rng = createRng(seed);
  const n = level === 3 ? 6 : 4;
  const boxRows = 2, boxCols = n === 6 ? 3 : 2;
  const shape = { n, boxRows, boxCols } as const;
  const [lo, hi] = level === 1 ? [8, 10] : level === 2 ? [5, 6] : [13, 15];
  for (;;) {
    const solution = fullGrid(rng, n, boxRows, boxCols);
    const want = rng.int(lo, hi);
    const givens = solution.slice();
    let count = givens.length;
    for (const i of rng.shuffle(givens.map((_, k) => k))) {
      if (count <= want) break;
      const v = givens[i]!;
      givens[i] = 0;
      const ok = countSolutions(shape, givens) === 1 && (level !== 1 || solvableBySingles(shape, givens));
      if (ok) count--;
      else givens[i] = v;
    }
    if (count === want) return { n, boxRows, boxCols, givens, solution };
  }
}
