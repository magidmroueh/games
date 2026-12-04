import { describe, expect, it } from 'vitest';
import { generate, isCorrect } from './generator';

describe('moon slices', () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: exactly one choice is correct and moons are valid fractions`, () => {
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        expect(p.choices.filter((c) => isCorrect(p, c))).toHaveLength(1);
        expect(isCorrect(p, p.choices[p.answer]!)).toBe(true);
        for (const f of p.moons) {
          expect(f.n).toBeGreaterThan(0);
          expect(f.n).toBeLessThanOrEqual(f.d);
          expect(f.d).toBeLessThanOrEqual(12);
          expect(Number.isInteger(f.n)).toBe(true);
        }
      }
    });
  }

  it('level 3 mixes comparing and equivalent fractions', () => {
    const modes = new Set(Array.from({ length: 60 }, (_, s) => generate(3, s).mode));
    expect(modes).toEqual(new Set(['compare', 'equivalent']));
  });
});
