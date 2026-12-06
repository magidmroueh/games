import { createRng, type Level } from '~/lib/rng';

/**
 * Mirror kinds:
 * - 'v': a vertical mirror line down the middle; the left half is drawn.
 * - 'h': a horizontal mirror line across the middle; the top half is drawn.
 * - 'd': a diagonal line from the top-left to the bottom-right corner; the lower-left triangle
 *   (and the squares on the line) are drawn.
 * - 'vh': two mirror lines at once; the top-left quarter is drawn.
 */
export type Kind = 'v' | 'h' | 'd' | 'vh';

export interface Puzzle {
  n: number;
  kind: Kind;
  /** Palette colour number 1–6 for the picture. */
  colour: number;
  /** The full finished picture, 1 = coloured square, row by row. */
  target: number[];
  /** True for squares the child fills in; the rest are drawn already. */
  open: boolean[];
}

/** True if (r, c) is in the drawn part for this kind. */
export function isGiven(kind: Kind, n: number, r: number, c: number): boolean {
  const h = n / 2;
  switch (kind) {
    case 'v':
      return c < h;
    case 'h':
      return r < h;
    case 'd':
      return r >= c;
    case 'vh':
      return r < h && c < h;
  }
}

/** The drawn square that (r, c) is the mirror image of. Drawn squares map to themselves. */
export function source(kind: Kind, n: number, r: number, c: number): [number, number] {
  if (isGiven(kind, n, r, c)) return [r, c];
  switch (kind) {
    case 'v':
      return [r, n - 1 - c];
    case 'h':
      return [n - 1 - r, c];
    case 'd':
      return [c, r];
    case 'vh':
      return [Math.min(r, n - 1 - r), Math.min(c, n - 1 - c)];
  }
}

const SIZE: Record<Level, number> = { 1: 6, 2: 8, 3: 8 };
const KINDS: Record<Level, readonly Kind[]> = { 1: ['v'], 2: ['v', 'h'], 3: ['d', 'vh'] };
/** Blue, red, orange, green, purple: bright enough to read on paper. */
const COLOURS = [1, 2, 3, 4, 5];

/** Is the drawn square right next to the mirror line? (So the picture joins across it.) */
function touchesLine(kind: Kind, n: number, r: number, c: number): boolean {
  const h = n / 2;
  if (kind === 'v') return c === h - 1;
  if (kind === 'h') return r === h - 1;
  if (kind === 'd') return r === c || r === c + 1;
  return r === h - 1 || c === h - 1;
}

export function generate(level: Level, seed: number): Puzzle {
  const rng = createRng(seed);
  const n = SIZE[level];
  const kind = rng.pick(KINDS[level]);
  const colour = rng.pick(COLOURS);
  const open = Array.from({ length: n * n }, (_, i) => !isGiven(kind, n, Math.floor(i / n), i % n));
  const openCount = open.filter(Boolean).length;
  for (let attempt = 0; ; attempt++) {
    const drawn = Array.from({ length: n * n }, (_, i) => (!open[i] && rng.chance(0.45) ? 1 : 0));
    const target = drawn.map((_, i) => {
      const [sr, sc] = source(kind, n, Math.floor(i / n), i % n);
      return drawn[sr * n + sc]!;
    });
    const toFill = target.filter((v, i) => v && open[i]).length;
    const joins = drawn.some((v, i) => v && touchesLine(kind, n, Math.floor(i / n), i % n));
    if ((toFill >= openCount * 0.3 && toFill <= openCount * 0.65 && joins) || attempt > 500) return { n, kind, colour, target, open };
  }
}

export const startCells = (p: Puzzle): number[] => p.target.map((v, i) => (p.open[i] ? 0 : v));
export const isSolved = (p: Puzzle, cells: number[]) => p.target.every((v, i) => cells[i] === v);
export const toggleCell = (p: Puzzle, cells: number[], i: number, value?: number): number[] => {
  if (!p.open[i]) return cells;
  const v = value ?? (cells[i] ? 0 : 1);
  return cells[i] === v ? cells : cells.map((x, j) => (j === i ? v : x));
};
