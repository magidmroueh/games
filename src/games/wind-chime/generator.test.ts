import { describe, expect, it } from 'vitest';
import { generate, imbalance, isSolved, nextSafeMove, options, type ChimeState } from './generator';
import { LEVELS } from '~/lib/rng';

describe('wind chime', () => {
  it('exactly one placement balances the beam, and the empty beam tips', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 400; seed++) {
        const p = generate(level, seed);
        const wins = options(p).filter((o) => isSolved(p, { placed: o }));
        expect(wins).toEqual([p.answer]);
        expect(imbalance(p, { placed: null })).not.toBe(0);
        p.tray.forEach((w) => {
          expect(w).toBeGreaterThanOrEqual(1);
          expect(w).toBeLessThanOrEqual(9);
        });
      }
  });

  it('level shapes: L1 same distance, L2 different distances, L3 two weights on one side', () => {
    for (let seed = 0; seed < 200; seed++) {
      const a = generate(1, seed);
      expect(a.answer.d).toBe(a.fixed[0]!.d);
      const b = generate(2, seed);
      expect(b.fixed).toHaveLength(1);
      expect(b.answer.d).not.toBe(b.fixed[0]!.d);
      expect(generate(3, seed).fixed).toHaveLength(2);
    }
  });

  it('the hint removes a wrong weight first, then shows the balancing one', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 100; seed++) {
        const p = generate(level, seed);
        for (const o of options(p)) {
          let s: ChimeState = { placed: o };
          for (let k = 0; k < 3 && !isSolved(p, s); k++) {
            const m = nextSafeMove(p, s)!;
            s = m.kind === 'remove' ? { placed: null } : { placed: { tray: m.tray, d: m.d } };
          }
          expect(isSolved(p, s)).toBe(true);
        }
      }
  });
});
