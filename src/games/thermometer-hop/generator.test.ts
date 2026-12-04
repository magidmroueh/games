import { describe, expect, it } from 'vitest';
import { generate, valueAt } from './generator';

describe('thermometer hop', () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: the answer is correct, on the scale, and needs a hop`, () => {
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        expect(p.op === '+' ? p.a + p.b : p.a - p.b).toBe(p.answer);
        for (const v of [p.a, p.answer]) {
          expect(v).toBeGreaterThanOrEqual(p.min);
          expect(v).toBeLessThanOrEqual(p.max);
        }
        expect(p.b).toBeGreaterThan(0);
      }
    });
  }

  it('level 1 is addition within 10', () => {
    for (let seed = 0; seed < 200; seed++) {
      const p = generate(1, seed);
      expect(p.op).toBe('+');
      expect(p.answer).toBeLessThanOrEqual(10);
    }
  });

  it('level 3 always involves a number below zero', () => {
    for (let seed = 0; seed < 200; seed++) {
      const p = generate(3, seed);
      expect(p.a < 0 || p.answer < 0).toBe(true);
    }
  });

  it('every answer can be reached by snapping', () => {
    for (let v = -10; v <= 10; v++) expect(valueAt((v + 10) / 20, -10, 10)).toBe(v);
  });
});
