import { describe, expect, it } from 'vitest';
import { generate } from './generator';

describe('garden rows', () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: answer is rows × cols and appears exactly once among 3 positive choices`, () => {
      for (let seed = 0; seed < 400; seed++) {
        const p = generate(level, seed);
        expect(p.answer).toBe(p.rows * p.cols);
        expect(p.choices).toHaveLength(3);
        expect(new Set(p.choices).size).toBe(3);
        expect(p.choices.filter((c) => c === p.answer)).toHaveLength(1);
        expect(p.choices.every((c) => c > 0)).toBe(true);
      }
    });
  }

  it('level 2 builds the 2, 5 and 10 tables and always has enough beds', () => {
    for (let seed = 0; seed < 200; seed++) {
      const p = generate(2, seed);
      expect([2, 5, 10]).toContain(p.cols);
      expect(p.rows).toBeLessThanOrEqual(p.beds);
    }
  });

  it('level 3 splits an array into two that add back up', () => {
    for (let seed = 0; seed < 200; seed++) {
      const p = generate(3, seed);
      expect(p.split).toBeGreaterThan(0);
      expect(p.split).toBeLessThan(p.cols);
      expect(p.rows * p.split + p.rows * (p.cols - p.split)).toBe(p.answer);
      expect(p.cols).toBeLessThanOrEqual(10);
      expect(p.rows).toBeLessThanOrEqual(10);
    }
  });
});
