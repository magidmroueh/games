import { describe, expect, it } from 'vitest';
import { allLit, COLS, generate, reflect, ROWS, solutions, trace } from './generator';
import { LEVELS } from '~/lib/rng';

describe('sunbeam mirrors', () => {
  it('mirrors turn light the way a child expects', () => {
    expect(reflect([1, 0], 1)).toEqual([0, -1]); // east into / goes up
    expect(reflect([1, 0], 3)).toEqual([0, 1]); // east into \ goes down
    expect(reflect([1, 0], 2)).toEqual([-1, 0]); // face-on bounces back
    expect(reflect([1, 0], 0)).toEqual([1, 0]); // edge-on passes
  });

  it('every puzzle can be solved by turning its mirrors, and does not start solved', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        expect(p.mirrors).toHaveLength(level);
        expect(solutions(p).length).toBeGreaterThan(0);
        expect(allLit(trace(p))).toBe(false);
        for (const x of [...p.mirrors, ...p.flowers, ...p.walls]) {
          expect(x.r).toBeGreaterThanOrEqual(0);
          expect(x.r).toBeLessThan(ROWS);
          expect(x.c).toBeGreaterThanOrEqual(0);
          expect(x.c).toBeLessThan(COLS);
        }
      }
  });

  it('L2 has a wall, L3 a prism and two flowers', () => {
    for (let seed = 0; seed < 100; seed++) {
      expect(generate(2, seed).walls).toHaveLength(1);
      const p = generate(3, seed);
      expect(p.prism).not.toBeNull();
      expect(p.flowers).toHaveLength(2);
      const sol = trace(p, solutions(p)[0]);
      expect(new Set(sol.beams.map((b) => b.colour))).toEqual(new Set(['sun', 'warm', 'cool']));
    }
  });

  it('beam always ends (no endless loops)', () => {
    for (let seed = 0; seed < 50; seed++) {
      const p = generate(3, seed);
      for (const s of [[0, 0, 0], [2, 2, 2], [1, 3, 1]] as const) expect(trace(p, [...s]).beams.length).toBeLessThan(10);
    }
  });
});
