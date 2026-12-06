import { describe, expect, it } from 'vitest';
import { countSolutions, generate, isSolved, nextSafeMove, wouldCross } from './generator';
import { createRng, LEVELS } from '~/lib/rng';

describe('island bridges', () => {
  it('every puzzle has exactly one solution, within the level limits', () => {
    const limits = { 1: [5, 4, 5], 2: [6, 6, 7], 3: [7, 8, 10] } as const;
    for (const level of LEVELS)
      for (let seed = 0; seed < 60; seed++) {
        const p = generate(level, seed);
        const [size, lo, hi] = limits[level];
        expect(p.size).toBe(size);
        expect(p.islands.length).toBeGreaterThanOrEqual(lo);
        expect(p.islands.length).toBeLessThanOrEqual(hi);
        const found: number[][] = [];
        expect(countSolutions(p, 3, found)).toBe(1);
        expect(found[0]).toEqual(p.solution);
        expect(isSolved(p, p.solution)).toBe(true);
        if (level === 1) expect(p.solution.every((v) => v <= 1)).toBe(true);
        // islands never touch, so each has a roomy touch area
        p.islands.forEach((a, i) => p.islands.forEach((b, j) => i < j && expect(Math.max(Math.abs(a.r - b.r), Math.abs(a.c - b.c))).toBeGreaterThan(1)));
      }
  });

  it('hints always point at a buildable change that leads to the solution', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 40; seed++) {
        const p = generate(level, seed);
        const rng = createRng(seed + 5);
        // a messy start: random bridges that don't cross
        let b = p.edges.map(() => 0);
        p.edges.forEach((_, i) => {
          if (rng.chance(0.4) && !wouldCross(p, b, i)) b[i] = rng.int(1, p.maxBridges);
        });
        for (let steps = 0; steps < 50 && !isSolved(p, b); steps++) {
          const m = nextSafeMove(p, b);
          expect(m).not.toBeNull();
          expect(m!.value).toBe(p.solution[m!.edge]);
          expect(b[m!.edge]).not.toBe(m!.value);
          if (m!.value > 0) expect(wouldCross(p, b, m!.edge)).toBe(false);
          b = b.map((v, i) => (i === m!.edge ? m!.value : v));
        }
        expect(isSolved(p, b)).toBe(true);
      }
  });
});
