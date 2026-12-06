import { describe, expect, it } from 'vitest';
import { sessionSeed } from './types';
import { GAMES } from './registry';
import { LEVELS } from '~/lib/rng';

describe('session variety', () => {
  it('a session never shows the same puzzle twice, for every game and level', () => {
    const repeats: string[] = [];
    for (const g of GAMES) {
      if (!g.generate || g.meta.freePlay) continue;
      for (const level of LEVELS)
        for (let s = 1; s <= 25; s++) {
          const n = g.meta.puzzles ?? 5;
          const ps = Array.from({ length: n }, (_, i) => JSON.stringify(g.generate!(level, sessionSeed(g, level, s, i))));
          if (new Set(ps).size < ps.length) repeats.push(`${g.meta.id} L${level} session ${s}`);
        }
    }
    expect(repeats).toEqual([]);
  });

  it('is deterministic (resume keeps the same puzzles)', () => {
    for (const g of GAMES.filter((x) => x.generate).slice(0, 10))
      expect(sessionSeed(g, 1, 7, 3)).toBe(sessionSeed({ meta: g.meta, generate: g.generate }, 1, 7, 3));
  });
});
