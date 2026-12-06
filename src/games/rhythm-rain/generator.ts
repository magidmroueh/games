import { createRng, type Level } from '~/lib/rng';

/** A long drop, a short drop, or a quiet rest. */
export type Beat = 'long' | 'short' | 'rest';
export type Tap = 'long' | 'short';

export interface RhythmPuzzle {
  beats: Beat[];
  /** L3: the drops are shown until the first listen ends, then hidden. */
  hideAfterFirst: boolean;
}

/** One time unit in ms. A long drop lasts 2 units, a short drop 1, a rest 2. */
export const UNIT_MS = 340;
export const units = (b: Beat) => (b === 'short' ? 1 : 2);

export interface Slot {
  index: number;
  beat: Beat;
  /** ms from the start of the playback */
  start: number;
  /** ms the drop sounds and glows (rests: how long the quiet lasts) */
  dur: number;
}

/** When each beat plays. A small breath between beats keeps long and short easy to tell apart. */
export function timeline(beats: readonly Beat[], unit = UNIT_MS): { slots: Slot[]; total: number } {
  const slots: Slot[] = [];
  let t = 0;
  beats.forEach((beat, index) => {
    const len = units(beat) * unit;
    slots.push({ index, beat, start: t, dur: Math.round(len * 0.8) });
    t += len + unit * 0.35;
  });
  return { slots, total: Math.round(t) };
}

/** The drops the child taps back, in order (rests are skipped: they fill in by themselves). */
export const drops = (beats: readonly Beat[]): Tap[] => beats.filter((b): b is Tap => b !== 'rest');

export type PressResult = { attempt: Tap[]; result: 'more' | 'wrong' | 'solved' };

/** One tap of the long or short button. A wrong tap clears the attempt. */
export function press(beats: readonly Beat[], attempt: readonly Tap[], tap: Tap): PressResult {
  const want = drops(beats);
  if (attempt.length >= want.length) return { attempt: attempt.slice(), result: 'solved' };
  if (want[attempt.length] !== tap) return { attempt: [], result: 'wrong' };
  const next = [...attempt, tap];
  return { attempt: next, result: next.length === want.length ? 'solved' : 'more' };
}

/** Beat index that the n-th tapped drop belongs to. */
export function beatIndexOfDrop(beats: readonly Beat[], n: number): number {
  let seen = -1;
  for (let i = 0; i < beats.length; i++) if (beats[i] !== 'rest' && ++seen === n) return i;
  return -1;
}

const longestRun = (xs: readonly Beat[]) => {
  let best = 0;
  let run = 0;
  xs.forEach((x, i) => {
    run = i > 0 && xs[i - 1] === x ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
};

export function isValid(p: RhythmPuzzle, level: Level): boolean {
  const { beats } = p;
  const n = beats.length;
  const lengthOk = level === 1 ? n >= 3 && n <= 4 : level === 2 ? n >= 5 && n <= 6 : n === 8;
  if (!lengthOk) return false;
  const rests = beats.filter((b) => b === 'rest').length;
  if (level === 1 && rests !== 0) return false;
  if (level === 2 && (rests < 1 || rests > 2)) return false;
  if (level === 3 && rests > 1) return false;
  // Rests sit between drops: never first, last or two together.
  if (beats[0] === 'rest' || beats[n - 1] === 'rest') return false;
  for (let i = 1; i < n; i++) if (beats[i] === 'rest' && beats[i - 1] === 'rest') return false;
  const d = drops(beats);
  if (!d.includes('long') || !d.includes('short')) return false;
  return longestRun(d) <= 3;
}

export function generate(level: Level, seed: number): RhythmPuzzle {
  const rng = createRng(seed);
  for (;;) {
    const n = level === 1 ? rng.int(3, 4) : level === 2 ? rng.int(5, 6) : 8;
    const rests = level === 1 ? 0 : level === 2 ? rng.int(1, 2) : rng.chance(0.5) ? 1 : 0;
    const beats: Beat[] = Array.from({ length: n }, () => (rng.chance(0.5) ? 'long' : 'short'));
    for (let r = 0; r < rests; r++) beats[rng.int(1, n - 2)] = 'rest';
    const p: RhythmPuzzle = { beats, hideAfterFirst: level === 3 };
    if (beats.filter((b) => b === 'rest').length === rests && isValid(p, level)) return p;
  }
}
