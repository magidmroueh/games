import { createRng, type Level } from '~/lib/rng';

export interface HopPuzzle {
  a: number;
  op: '+' | '-';
  b: number;
  answer: number;
  min: number;
  max: number;
}

export function generate(level: Level, seed: number): HopPuzzle {
  const rng = createRng(seed);
  if (level === 1) {
    const answer = rng.int(2, 10);
    const a = rng.int(0, answer - 1);
    return { a, op: '+', b: answer - a, answer, min: 0, max: 10 };
  }
  if (level === 2) {
    if (rng.chance(0.5)) {
      const answer = rng.int(3, 20);
      const a = rng.int(1, answer - 1);
      return { a, op: '+', b: answer - a, answer, min: 0, max: 20 };
    }
    const a = rng.int(3, 20);
    const b = rng.int(1, Math.min(a, 12));
    return { a, op: '-', b, answer: a - b, min: 0, max: 20 };
  }
  // Level 3: crossing zero on a thermometer from -10 to 10.
  for (;;) {
    const a = rng.int(-6, 8);
    const op = rng.chance(0.65) ? '-' : '+';
    const b = rng.int(2, 9);
    const answer = op === '+' ? a + b : a - b;
    const crosses = (a >= 0) !== (answer >= 0) || a < 0 || answer < 0;
    if (answer >= -10 && answer <= 10 && crosses) return { a, op, b, answer, min: -10, max: 10 };
  }
}

/** Snap a 0..1 position (0 = bottom) to a whole number on the scale. */
export function valueAt(fraction: number, min: number, max: number): number {
  const f = Math.max(0, Math.min(1, fraction));
  return Math.round(min + f * (max - min));
}
