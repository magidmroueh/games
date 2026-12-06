import { describe, expect, it } from 'vitest';
import { categoryPoints, canSkip, fivePoints, LETTERS, MAX_SKIPS } from './logic';

describe('act and describe scoring', () => {
  it('five-in-thirty: 5 → 2, 3–4 → 1, else 0', () => {
    expect([0, 1, 2, 3, 4, 5].map(fivePoints)).toEqual([0, 0, 0, 1, 1, 2]);
  });
  it('three skips per turn', () => {
    expect(MAX_SKIPS).toBe(3);
    expect(canSkip(1)).toBe(true);
    expect(canSkip(0)).toBe(false);
  });
  it('city-country-river letters skip Q, X and Y; guide is 10/5/0', () => {
    expect(LETTERS).not.toContain('Q');
    expect(LETTERS).not.toContain('X');
    expect(LETTERS).not.toContain('Y');
    expect(LETTERS).toHaveLength(23);
    expect(['unique', 'shared', 'empty'].map((a) => categoryPoints(a as 'unique'))).toEqual([10, 5, 0]);
  });
});
