import { createRng, type Level, type Rng } from '~/lib/rng';
import { PALETTE } from './palette';
import { PICTURES } from './pictures';

/** Grid size and number of colours per level. */
export const SIZE: Record<Level, 6 | 8 | 10> = { 1: 6, 2: 8, 3: 10 };
export const COLOURS: Record<Level, number> = { 1: 2, 2: 4, 3: 3 };
/** L3 lists every square to paint; keep that list short enough to read calmly. */
export const MAX_RUNS = 18;
const SLOTS = 'abcd';

/** Cells hold 0 (empty paper) or a palette colour number 1–6. Row by row, top to bottom. */
export type Cells = number[];

export interface Puzzle {
  n: number;
  /** Colour numbers (1-based into PALETTE) the child can paint with, in palette order. */
  colours: number[];
  target: Cells;
  source: 'picture' | 'quilt';
}

const allColours = () => PALETTE.map((_, i) => i + 1);

/** A picture from the data set, its slots filled with the chosen colours, maybe flipped left–right. */
export function fromPicture(rows: readonly string[], colours: number[], flip: boolean): Cells {
  const n = rows.length;
  const out: Cells = [];
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const ch = rows[r]![flip ? n - 1 - c : c]!;
      const slot = SLOTS.indexOf(ch);
      out.push(slot < 0 ? 0 : colours[slot] ?? 0);
    }
  return out;
}

/**
 * A quilt block: symmetric across both middles and both diagonals, like a patchwork square.
 * Only the cells with r ≥ c in the top-left quarter are chosen; the rest are reflections.
 */
export function quilt(n: number, colours: number[], rng: Rng): Cells {
  const h = n / 2;
  const base: number[][] = Array.from({ length: h }, () => Array.from({ length: h }, () => 0));
  for (let r = 0; r < h; r++)
    for (let c = 0; c <= r; c++) base[r]![c] = rng.chance(0.4) ? 0 : rng.pick(colours);
  const out: Cells = [];
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const qr = Math.min(r, n - 1 - r), qc = Math.min(c, n - 1 - c);
      out.push(base[Math.max(qr, qc)]![Math.min(qr, qc)]!);
    }
  return out;
}

export interface Run {
  r: number;
  c0: number;
  c1: number;
}

/** Squares of one colour as row-by-row stretches, e.g. B3–E3, for the L3 list. */
export function runsOf(cells: Cells, n: number, value: number): Run[] {
  const out: Run[] = [];
  for (let r = 0; r < n; r++) {
    let c = 0;
    while (c < n) {
      if (cells[r * n + c] !== value) {
        c++;
        continue;
      }
      const c0 = c;
      while (c + 1 < n && cells[r * n + c + 1] === value) c++;
      out.push({ r, c0, c1: c });
      c++;
    }
  }
  return out;
}

/** Column letter and row number, A1 at the top left. */
export const cellName = (r: number, c: number) => `${'ABCDEFGHIJ'[c]}${r + 1}`;

export const totalRuns = (p: { n: number; colours: number[]; target: Cells }) =>
  p.colours.reduce((s, v) => s + runsOf(p.target, p.n, v).length, 0);

const usesAll = (cells: Cells, colours: number[]) => colours.every((v) => cells.includes(v));

export function generate(level: Level, seed: number): Puzzle {
  const rng = createRng(seed);
  const n = SIZE[level];
  const colours = rng.shuffle(allColours()).slice(0, COLOURS[level]).sort((a, b) => a - b);
  const pictures = PICTURES.filter((p) => p.size === n);
  const ok = (target: Cells) => {
    if (!usesAll(target, colours)) return false;
    const filled = target.filter((v) => v > 0).length / (n * n);
    if (filled < 0.3 || filled > 0.7) return false;
    return level < 3 || totalRuns({ n, colours, target }) <= MAX_RUNS;
  };
  if (rng.chance(0.5)) {
    for (let i = 0; i < 300; i++) {
      const target = quilt(n, colours, rng);
      if (ok(target)) return { n, colours, target, source: 'quilt' };
    }
  }
  const pic = rng.pick(pictures);
  const slots = rng.shuffle(colours);
  return { n, colours, target: fromPicture(pic.rows, slots, rng.chance(0.5)), source: 'picture' };
}

export const emptyCells = (n: number): Cells => Array.from({ length: n * n }, () => 0);
export const isSolved = (p: Puzzle, cells: Cells) => p.target.every((v, i) => cells[i] === v);
export const paintCell = (cells: Cells, i: number, v: number): Cells => (cells[i] === v ? cells : cells.map((x, j) => (j === i ? v : x)));

// ---- Free mode: saved pictures ----

export const SAVED_MAX = 12;
export const FREE_SIZES = [6, 8, 10] as const;

export interface SavedPicture {
  id: number;
  n: number;
  cells: Cells;
}

export function addPicture(list: SavedPicture[], n: number, cells: Cells, id: number): SavedPicture[] {
  if (cells.every((v) => v === 0)) return list;
  return [{ id, n, cells: cells.slice() }, ...list].slice(0, SAVED_MAX);
}

/** Saved pictures as read from storage: anything malformed is dropped, never crashes the page. */
export function cleanPictures(raw: unknown): SavedPicture[] {
  if (!Array.isArray(raw)) return [];
  const out: SavedPicture[] = [];
  for (const d of raw) {
    if (!d || typeof d !== 'object') continue;
    const { id, n, cells } = d as Partial<SavedPicture>;
    if (!(FREE_SIZES as readonly unknown[]).includes(n) || !Array.isArray(cells) || cells.length !== n! * n!) continue;
    if (!cells.every((v) => Number.isInteger(v) && v >= 0 && v <= PALETTE.length)) continue;
    if (cells.every((v) => v === 0)) continue;
    const safeId = typeof id === 'number' && Number.isFinite(id) ? id : out.length;
    if (out.some((o) => o.id === safeId)) continue;
    out.push({ id: safeId, n: n!, cells: cells.slice() });
  }
  return out.slice(0, SAVED_MAX);
}
