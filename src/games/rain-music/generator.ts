/** Rain music has no puzzles. These pure helpers keep the grid and saved tunes tidy. */
export const STEPS = 8;
export const NOTES = 5;
/** Five-note (pentatonic) scale, high to low: A4 G4 E4 D4 C4. Any mix sounds gentle. */
export const FREQS = [440, 392, 329.63, 293.66, 261.63] as const;
export const TUNES_MAX = 6;
export const STEP_MS = { normal: 520, slow: 800 } as const;

/** One bitmask per step; bit n means note n (0 = highest) is on. */
export type Grid = number[];

export const emptyGrid = (): Grid => Array.from({ length: STEPS }, () => 0);
export const isOn = (g: Grid, step: number, note: number) => ((g[step] ?? 0) >> note) & 1;
export const toggle = (g: Grid, step: number, note: number): Grid => g.map((v, i) => (i === step ? v ^ (1 << note) : v));
export const notesAt = (g: Grid, step: number) => Array.from({ length: NOTES }, (_, n) => n).filter((n) => isOn(g, step, n));
export const isEmpty = (g: Grid) => g.every((v) => v === 0);
export const nextStep = (s: number) => (s + 1) % STEPS;

export interface Tune {
  id: number;
  grid: Grid;
  slow: boolean;
}

export function addTune(list: Tune[], grid: Grid, slow: boolean, id: number): Tune[] {
  if (isEmpty(grid)) return list;
  return [{ id, grid: grid.slice(), slow }, ...list].slice(0, TUNES_MAX);
}

/** Saved data comes from localStorage; keep only well-formed tunes. */
export function cleanTunes(raw: unknown): Tune[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((t): t is Tune => !!t && typeof t === 'object' && Array.isArray((t as Tune).grid) && (t as Tune).grid.length === STEPS)
    .map((t) => ({ id: Number(t.id) || 0, slow: !!t.slow, grid: t.grid.map((v) => (Number(v) | 0) & ((1 << NOTES) - 1)) }))
    .slice(0, TUNES_MAX);
}
