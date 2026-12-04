import { describe, expect, it } from 'vitest';
import { dist } from '~/lib/geometry';
import { generate, isSolvable, MIN_STAR_DIST } from './generator';

describe('star paths generator', () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: 300 seeds are all solvable and well spaced`, () => {
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        expect(isSolvable(p)).toBe(true);
        for (const a of p.stars)
          for (const b of p.stars) if (a !== b) expect(dist(a, b)).toBeGreaterThanOrEqual(MIN_STAR_DIST - 0.002);
      }
    });
  }

  it('level 1 counts by ones up to 10', () => {
    for (let seed = 0; seed < 100; seed++) {
      const p = generate(1, seed);
      expect(p.step).toBe(1);
      expect(Math.max(...p.order)).toBeLessThanOrEqual(10);
      expect(p.stars.some((s) => s.decoy)).toBe(false);
    }
  });

  it('level 2 skips by 2, 5 or 10', () => {
    for (let seed = 0; seed < 100; seed++) expect([2, 5, 10]).toContain(generate(2, seed).step);
  });

  it('level 3 uses 3, 4, 6, 7 and sometimes counts backwards', () => {
    const modes = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
      const p = generate(3, seed);
      expect([3, 4, 6, 7]).toContain(p.step);
      modes.add(p.mode);
    }
    expect(modes.has('back')).toBe(true);
  });

  it('is deterministic', () => {
    expect(generate(2, 42)).toEqual(generate(2, 42));
  });
});
