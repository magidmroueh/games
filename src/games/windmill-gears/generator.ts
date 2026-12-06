import { createRng, type Level } from '~/lib/rng';

export type Spin = 'cw' | 'ccw';
export type Question = 'direction' | 'speed' | 'turns';
export interface GearPuzzle {
  question: Question;
  teeth: number[];
  /** Which way the windmill turns the first gear. */
  first: Spin;
  /** turns: how many times the first gear turns. */
  firstTurns: number;
  /** Answer choices as strings: 'cw'/'ccw', 'faster'/'slower'/'same', or a number of turns ("1.5"). */
  choices: string[];
  answer: string;
}
export interface GearState {
  picked: string | null;
  tried: string[];
  /** True once the gears have run with the right prediction. */
  solvedRun: boolean;
}
export type GearHint = { kind: 'eliminate'; choice: string } | { kind: 'trace'; gear: number };

/** Neighbours turn opposite ways; gear i turns teeth[0]/teeth[i] times for each turn of the first. */
export const spinOf = (first: Spin, i: number): Spin => (i % 2 === 0 ? first : first === 'cw' ? 'ccw' : 'cw');
export const ratio = (teeth: number[], i: number) => teeth[0]! / teeth[i]!;
export const lastTurns = (teeth: number[], firstTurns: number) => firstTurns * ratio(teeth, teeth.length - 1);

/** Whole numbers stay whole; halves are written with ½. */
export const fmtTurns = (x: number) => (Number.isInteger(x) ? String(x) : `${Math.floor(x) || ''}½`);

export function answerFor(p: Pick<GearPuzzle, 'question' | 'teeth' | 'first' | 'firstTurns'>): string {
  const last = p.teeth.length - 1;
  if (p.question === 'direction') return spinOf(p.first, last);
  if (p.question === 'speed') {
    const r = ratio(p.teeth, last);
    return r > 1 ? 'faster' : r < 1 ? 'slower' : 'same';
  }
  return String(lastTurns(p.teeth, p.firstTurns));
}

export const initialState = (): GearState => ({ picked: null, tried: [], solvedRun: false });
export const isSolved = (_p: GearPuzzle, s: GearState) => s.solvedRun;

/**
 * Hints never give the answer away: with three choices, fade one wrong choice while two remain;
 * for the direction question, show which way the second gear turns (only when it is not the last).
 */
export function nextSafeMove(p: GearPuzzle, s: GearState): GearHint | null {
  if (s.solvedRun) return null;
  const wrong = p.choices.filter((c) => c !== p.answer && !s.tried.includes(c));
  if (wrong.length >= 2) return { kind: 'eliminate', choice: wrong[0]! };
  if (p.question === 'direction' && p.teeth.length >= 3) return { kind: 'trace', gear: 1 };
  return null;
}

export function generate(level: Level, seed: number): GearPuzzle {
  const rng = createRng(seed);
  const first: Spin = rng.chance(0.5) ? 'cw' : 'ccw';
  if (level === 1) {
    const n = rng.int(2, 4);
    const teeth = Array.from({ length: n }, () => rng.pick([10, 12, 14]));
    const p = { question: 'direction' as const, teeth, first, firstTurns: 1 };
    return { ...p, choices: ['cw', 'ccw'], answer: answerFor(p) };
  }
  if (level === 2) {
    const n = rng.int(2, 4);
    const pool = [8, 10, 12, 16, 20];
    const teeth = Array.from({ length: n }, () => rng.pick(pool));
    if (rng.chance(0.25)) teeth[n - 1] = teeth[0]!; // sometimes the same speed
    const p = { question: 'speed' as const, teeth, first, firstTurns: 1 };
    return { ...p, choices: ['faster', 'slower', 'same'], answer: answerFor(p) };
  }
  for (;;) {
    const n = rng.int(2, 3);
    const pool = [8, 12, 16, 24];
    const teeth = Array.from({ length: n }, () => rng.pick(pool));
    const firstTurns = rng.int(1, 4);
    const a = lastTurns(teeth, firstTurns);
    if (!Number.isInteger(a * 2) || a === firstTurns || a > 8) continue;
    const near = [firstTurns, firstTurns * ratio(teeth, n - 1) ** -1, a * 2, a / 2, a + 1, a - 0.5]
      .filter((x) => x > 0 && x <= 8 && Number.isInteger(x * 2) && x !== a);
    const distract = [...new Set(near)].slice(0, 2);
    if (distract.length < 2) continue;
    const p = { question: 'turns' as const, teeth, first, firstTurns };
    return { ...p, choices: rng.shuffle([a, ...distract]).map(String), answer: answerFor(p) };
  }
}
