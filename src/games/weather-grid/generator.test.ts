import { describe, expect, it } from 'vitest';
import { conflicts, countSolutions, generate, isSolved, nextSafeMove, solvableBySingles } from './generator';
import { createRng, LEVELS } from '~/lib/rng';

describe('weather grid', () => {
  it('every puzzle has exactly one solution and the right number of givens', () => {
    const ranges = { 1: [8, 10], 2: [5, 6], 3: [13, 15] } as const;
    for (const level of LEVELS)
      for (let seed = 0; seed < (level === 3 ? 40 : 120); seed++) {
        const p = generate(level, seed);
        expect(countSolutions(p, p.givens, 3)).toBe(1);
        const g = p.givens.filter(Boolean).length;
        expect(g).toBeGreaterThanOrEqual(ranges[level][0]);
        expect(g).toBeLessThanOrEqual(ranges[level][1]);
        expect(conflicts(p, p.solution).size).toBe(0);
        p.givens.forEach((v, i) => v && expect(v).toBe(p.solution[i]));
      }
  });

  it('level 1 needs only single-cell elimination', () => {
    for (let seed = 0; seed < 120; seed++) {
      const p = generate(1, seed);
      expect(solvableBySingles(p, p.givens)).toBe(true);
    }
  });

  it('the hint is always a real move that is part of the solution, and following hints solves it', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 25; seed++) {
        const p = generate(level, seed);
        const rng = createRng(seed + 99);
        // a messy half-finished grid: some right, some wrong, some empty
        let cells = p.givens.map((v, i) => (v ? v : rng.chance(0.3) ? p.solution[i]! : rng.chance(0.3) ? rng.int(1, p.n) : 0));
        for (let steps = 0; steps < p.n * p.n + 1 && !isSolved(p, cells); steps++) {
          const m = nextSafeMove(p, cells)!;
          expect(m).not.toBeNull();
          expect(p.givens[m.cell]).toBe(0);
          expect(m.value).toBe(p.solution[m.cell]);
          expect(cells[m.cell]).not.toBe(m.value);
          cells = cells.map((v, i) => (i === m.cell ? m.value : v));
        }
        expect(isSolved(p, cells)).toBe(true);
        expect(nextSafeMove(p, cells)).toBeNull();
      }
  });

  it('flags only real duplicates', () => {
    const p = generate(1, 3);
    const cells = p.solution.slice();
    expect(conflicts(p, cells).size).toBe(0);
    const i = p.givens.findIndex((v) => v === 0);
    const other = p.solution.findIndex((v, k) => k !== i && Math.floor(k / p.n) === Math.floor(i / p.n) && v !== p.solution[i]);
    cells[i] = p.solution[other]!;
    expect(conflicts(p, cells).has(i)).toBe(true);
  });
});
