import { createRng, type Level } from '~/lib/rng';

/**
 * A plank with whole steps 0..n. The crate sits on step 0, the push presses on step n,
 * and the pivot is on a step p between them (1..n−1).
 */
export interface LeverPuzzle {
  n: number;
  weight: number;
  /** Push strengths to choose from (one at L1/L2; small, medium, large at L3). */
  pushes: number[];
  /** Where the pivot starts. */
  start: number;
  /** L1 only: the two pivot spots to choose from. */
  spots: number[];
  /** Index of the push that solves it: the smallest that can lift the crate anywhere. */
  answer: number;
}

/** The rule: push × its distance must be more than crate weight × its distance. */
export const lifts = (n: number, pivot: number, weight: number, push: number) => push * (n - pivot) > weight * pivot;

export const pivots = (n: number) => Array.from({ length: n - 1 }, (_, i) => i + 1);
export const working = (n: number, weight: number, push: number) => pivots(n).filter((p) => lifts(n, p, weight, push));

/** The smallest push (by index, pushes ascending) that lifts the crate at some pivot, or −1. */
export const smallestPush = (p: Pick<LeverPuzzle, 'n' | 'weight' | 'pushes'>) =>
  p.pushes.findIndex((push) => working(p.n, p.weight, push).length > 0);

/** No exact balance anywhere, so every spot clearly lifts or clearly doesn't. */
const noTies = (n: number, weight: number, push: number) => pivots(n).every((p) => push * (n - p) !== weight * p);

export function generate(level: Level, seed: number): LeverPuzzle {
  const rng = createRng(seed);
  for (;;) {
    if (level === 1) {
      const n = 6;
      const weight = rng.int(3, 6);
      const push = rng.int(2, 4);
      if (!noTies(n, weight, push)) continue;
      const yes = working(n, weight, push);
      const no = pivots(n).filter((p) => !yes.includes(p));
      if (!yes.length || !no.length) continue;
      const a = rng.pick(yes), b = rng.pick(no);
      if (Math.abs(a - b) < 2) continue;
      return { n, weight, pushes: [push], start: b, spots: rng.shuffle([a, b]), answer: 0 };
    }
    const n = 8;
    if (level === 2) {
      const weight = rng.int(3, 12);
      const push = rng.int(2, 7);
      if (push === weight || !noTies(n, weight, push)) continue;
      const yes = working(n, weight, push);
      if (yes.length < 1 || yes.length > 5) continue;
      const start = rng.pick(pivots(n).filter((p) => !yes.includes(p) && p >= 3));
      return { n, weight, pushes: [push], start, spots: [], answer: 0 };
    }
    const weight = rng.int(12, 40);
    const pushes = rng.shuffle(Array.from({ length: 12 }, (_, i) => i + 1)).slice(0, 3).sort((a, b) => a - b);
    if (pushes[1]! - pushes[0]! < 2 || pushes[2]! - pushes[1]! < 2) continue;
    if (!pushes.every((push) => noTies(n, weight, push))) continue;
    const answer = smallestPush({ n, weight, pushes });
    if (answer < 1) continue; // the small push never works: choosing matters
    const start = 4;
    if (lifts(n, start, weight, pushes[answer]!)) continue;
    return { n, weight, pushes, start, spots: [], answer };
  }
}
