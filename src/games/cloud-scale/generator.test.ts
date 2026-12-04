import { describe, expect, it } from 'vitest';
import { balances, generate } from './generator';

describe('cloud scale', () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: exactly one choice balances the scale`, () => {
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        expect(Number.isInteger(p.x)).toBe(true);
        expect(p.x).toBeGreaterThan(0);
        expect(balances(p, p.x)).toBe(true);
        expect(p.choices).toHaveLength(3);
        expect(p.choices.filter((c) => balances(p, c))).toHaveLength(1);
        expect(p.right).toBeLessThanOrEqual(20);
      }
    });
  }
  it('level 1 has no extra blocks; level 3 has two or three boxes', () => {
    for (let seed = 0; seed < 100; seed++) {
      expect(generate(1, seed).extra).toBe(0);
      expect(generate(3, seed).boxes).toBeGreaterThanOrEqual(2);
    }
  });
});
