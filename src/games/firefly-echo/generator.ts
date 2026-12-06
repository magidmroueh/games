import { createRng, type Level } from '~/lib/rng';

/** Five fireflies, each with its own note of the C major pentatonic scale (C5 D5 E5 G5 A5), low to high. */
export const FREQS = [523.25, 587.33, 659.25, 783.99, 880] as const;
export const FIREFLIES = FREQS.length;

/** Fixed spots in the meadow (percent of its width and height): a gentle zigzag, low notes on the left. */
export const SPOTS: readonly { x: number; y: number }[] = [
  { x: 14, y: 66 },
  { x: 32, y: 28 },
  { x: 50, y: 68 },
  { x: 68, y: 28 },
  { x: 86, y: 66 },
];

/** About 700 ms per glow: lit for most of it, then a short dark gap so repeats stay visible. */
export const STEP_MS = 700;
export const LIT_MS = 480;

export interface EchoPuzzle {
  /** Firefly indexes, in the order they glow. */
  seq: number[];
  /** L3 sometimes: tap the sequence back from last to first. */
  backwards: boolean;
}

export const LENGTHS: Record<Level, { min: number; max: number }> = {
  1: { min: 2, max: 4 },
  2: { min: 3, max: 6 },
  3: { min: 4, max: 8 },
};
/** Backwards rounds stay a little shorter. */
export const BACKWARDS_MAX = 6;

export function generate(level: Level, seed: number): EchoPuzzle {
  const rng = createRng(seed);
  const backwards = level === 3 && rng.chance(0.35);
  const { min, max } = LENGTHS[level];
  const len = backwards ? rng.int(min, BACKWARDS_MAX) : rng.int(level === 3 ? min + 1 : min, max);
  const seq: number[] = [];
  // Never the same firefly twice in a row, so every glow is a clear new step.
  while (seq.length < len) {
    const f = rng.int(0, FIREFLIES - 1);
    if (f !== seq[seq.length - 1]) seq.push(f);
  }
  return { seq, backwards };
}

/** The taps the child should make. */
export const expected = (p: EchoPuzzle) => (p.backwards ? [...p.seq].reverse() : p.seq);

/** After these taps: still going, a miss, or the whole sequence echoed. */
export function check(p: EchoPuzzle, taps: readonly number[]): 'ok' | 'miss' | 'done' {
  const want = expected(p);
  for (let i = 0; i < taps.length; i++) if (taps[i] !== want[i]) return 'miss';
  return taps.length >= want.length ? 'done' : 'ok';
}
