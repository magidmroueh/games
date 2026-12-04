/**
 * Small, deterministic PRNG (mulberry32). Every puzzle generator takes a
 * seed and builds its puzzle only from this, so the same seed always gives
 * the same puzzle and the games never run out.
 */
export interface Rng {
  /** Float in [0, 1). */
  next(): number;
  /** Integer in [min, max], inclusive. */
  int(min: number, max: number): number;
  pick<T>(items: readonly T[]): T;
  shuffle<T>(items: readonly T[]): T[];
  chance(p: number): boolean;
}

export function createRng(seed: number): Rng {
  let a = (Math.floor(seed) ^ 0x9e3779b9) >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  return {
    next,
    int,
    pick: (items) => {
      if (items.length === 0) throw new Error('pick from empty list');
      return items[int(0, items.length - 1)]!;
    },
    shuffle: (items) => {
      const out = items.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = int(0, i);
        [out[i], out[j]] = [out[j]!, out[i]!];
      }
      return out;
    },
    chance: (p) => next() < p,
  };
}

/** Shuffle three-ish choices so the answer is not always in the same spot. */
/** The answer plus up to `count - 1` distinct distractors, shuffled. */
export function withAnswer<T>(
  rng: Rng,
  answer: T,
  distractors: T[],
  count = 3,
  eq: (a: T, b: T) => boolean = Object.is,
): T[] {
  const unique: T[] = [];
  for (const d of distractors) {
    if (unique.length >= count - 1) break;
    if (!eq(d, answer) && !unique.some((u) => eq(u, d))) unique.push(d);
  }
  return rng.shuffle([answer, ...unique]);
}

export type Level = 1 | 2 | 3;
export const LEVELS: readonly Level[] = [1, 2, 3];
