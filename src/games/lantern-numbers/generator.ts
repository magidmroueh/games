import { createRng, withAnswer, type Level } from '~/lib/rng';

export type Mode = 'make' | 'read' | 'add';
export interface LanternPuzzle {
  mode: Mode;
  /** Lantern values, biggest first (8 4 2 1, then 16 and 32 join). */
  values: number[];
  /** make: the number to show. add: a + b. read: the number the lit lanterns show. */
  target: number;
  /** add: the two lit rows to add. */
  rows?: [number, number];
  /** read: the lanterns already lit, and three numbers to choose from. */
  shown?: number;
  choices?: number[];
}
export interface LanternState {
  lit: boolean[];
  tried: number[];
  picked: number | null;
}
export type LanternMove = { kind: 'toggle'; index: number } | { kind: 'eliminate'; choice: number };

export const valuesFor = (count: number) => Array.from({ length: count }, (_, i) => 2 ** (count - 1 - i));
export const litOf = (values: number[], n: number) => values.map((v) => (n & v) !== 0);
export const total = (values: number[], lit: boolean[]) => values.reduce((s, v, i) => s + (lit[i] ? v : 0), 0);
export const parts = (values: number[], lit: boolean[]) => values.filter((_, i) => lit[i]);

export const initialState = (p: LanternPuzzle): LanternState => ({ lit: p.values.map(() => false), tried: [], picked: null });

export function isSolved(p: LanternPuzzle, s: LanternState): boolean {
  return p.mode === 'read' ? s.picked === p.target : total(p.values, s.lit) === p.target;
}

/**
 * One safe move. Make/add: the biggest lantern that is in the wrong state.
 * Read: fade one wrong number, but only while two wrong ones remain, so a hint never gives the answer away.
 */
export function nextSafeMove(p: LanternPuzzle, s: LanternState): LanternMove | null {
  if (isSolved(p, s)) return null;
  if (p.mode === 'read') {
    const wrong = p.choices!.filter((c) => c !== p.target && !s.tried.includes(c));
    return wrong.length >= 2 ? { kind: 'eliminate', choice: wrong[0]! } : null;
  }
  const want = litOf(p.values, p.target);
  const index = want.findIndex((w, i) => w !== s.lit[i]);
  return index < 0 ? null : { kind: 'toggle', index };
}

export function generate(level: Level, seed: number): LanternPuzzle {
  const rng = createRng(seed);
  if (level === 1) return { mode: 'make', values: valuesFor(4), target: rng.int(1, 15) };
  if (level === 2) {
    const values = valuesFor(5);
    if (rng.chance(0.5)) return { mode: 'make', values, target: rng.int(3, 31) };
    const shown = rng.int(3, 31);
    // Near misses: the same lanterns with one lantern more or less.
    const near = values.map((v) => shown ^ v).filter((x) => x > 0 && x <= 31);
    return { mode: 'read', values, target: shown, shown, choices: withAnswer(rng, shown, rng.shuffle(near)) };
  }
  const values = valuesFor(6);
  const a = rng.int(3, 40);
  const b = rng.int(2, Math.min(63 - a, 40));
  return { mode: 'add', values, target: a + b, rows: [a, b] };
}
