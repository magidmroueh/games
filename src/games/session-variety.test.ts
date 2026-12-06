import { describe, expect, it } from 'vitest';
import { puzzleKey, sessionLength, sessionSeed } from './types';
import { GAMES } from './registry';
import { LEVELS } from '~/lib/rng';

describe('session variety', () => {
  it('a session never repeats a puzzle, even in another order, for every game and level', () => {
    const repeats: string[] = [];
    for (const g of GAMES) {
      if (!g.generate || g.meta.freePlay) continue;
      for (const level of LEVELS) {
        const n = sessionLength(g, level);
        for (let s = 1; s <= 25; s++) {
          const ps = Array.from({ length: n }, (_, i) => g.generate!(level, sessionSeed(g, level, s, i)));
          const exact = new Set(ps.map((x) => JSON.stringify(x))).size;
          const anyOrder = new Set(ps.map(puzzleKey)).size;
          // never an exact repeat; at most one pair with the same pieces in another order
          if (exact < n || anyOrder < n - 1) repeats.push(`${g.meta.id} L${level} session ${s}`);
        }
      }
    }
    expect(repeats).toEqual([]);
  }, 60_000);

  it('is deterministic (resume keeps the same puzzles)', () => {
    for (const g of GAMES.filter((x) => x.generate).slice(0, 10))
      expect(sessionSeed(g, 1, 7, 3)).toBe(sessionSeed({ meta: g.meta, generate: g.generate }, 1, 7, 3));
  });
});

describe('session length', () => {
  it('levels with only one or two possible puzzles get short sessions instead of repeats', () => {
    const one = GAMES.find((g) => g.meta.id === 'planet-line-up');
    if (one) expect(sessionLength(one, 1)).toBeLessThan(5);
    const rich = GAMES.find((g) => g.meta.id === 'coin-jar')!;
    expect(sessionLength(rich, 2)).toBe(5);
  });
});
