import { describe, expect, it } from 'vitest';
import { generate, isGiven, isSolved, source, startCells, toggleCell, type Kind } from './generator';
import { LEVELS } from '~/lib/rng';

/** Independent check of each mirror: the reflection of (r, c) across every line of the kind. */
const reflections = (kind: Kind, n: number, r: number, c: number): [number, number][] => {
  const v: [number, number] = [r, n - 1 - c], h: [number, number] = [n - 1 - r, c];
  if (kind === 'v') return [v];
  if (kind === 'h') return [h];
  if (kind === 'd') return [[c, r]];
  return [v, h, [n - 1 - r, n - 1 - c]];
};

describe('mirror half', () => {
  it('uses the right grid and mirror for each level', () => {
    for (let seed = 0; seed < 300; seed++) {
      const a = generate(1, seed);
      expect([a.n, a.kind]).toEqual([6, 'v']);
      const b = generate(2, seed);
      expect(b.n).toBe(8);
      expect(['v', 'h']).toContain(b.kind);
      const c = generate(3, seed);
      expect(c.n).toBe(8);
      expect(['d', 'vh']).toContain(c.kind);
    }
    const kinds = new Set(Array.from({ length: 100 }, (_, s) => generate(3, s).kind));
    expect(kinds).toEqual(new Set(['d', 'vh']));
  });

  it('the target is the exact mirror image of the drawn half, and every puzzle is solvable', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        const { n } = p;
        const at = (r: number, c: number) => p.target[r * n + c];
        for (let r = 0; r < n; r++)
          for (let c = 0; c < n; c++) {
            for (const [rr, cc] of reflections(p.kind, n, r, c)) expect(at(rr, cc)).toBe(at(r, c));
            const [sr, sc] = source(p.kind, n, r, c);
            expect(isGiven(p.kind, n, sr, sc)).toBe(true);
            expect(p.open[r * n + c]).toBe(!isGiven(p.kind, n, r, c));
          }
        // The child's part has something to fill, but not everything.
        const toFill = p.target.filter((v, i) => v && p.open[i]).length;
        const open = p.open.filter(Boolean).length;
        expect(toFill).toBeGreaterThanOrEqual(open * 0.3);
        expect(toFill).toBeLessThanOrEqual(open * 0.65);
        // Solve by tapping each square that should be filled.
        let cells = startCells(p);
        expect(isSolved(p, cells)).toBe(false);
        p.target.forEach((v, i) => {
          if (v && p.open[i]) cells = toggleCell(p, cells, i);
        });
        expect(isSolved(p, cells)).toBe(true);
      }
  });

  it('drawn squares cannot be changed, and wrong squares can be tapped off again', () => {
    const p = generate(1, 3);
    const start = startCells(p);
    const given = p.open.findIndex((o) => !o);
    expect(toggleCell(p, start, given)).toBe(start);
    const wrong = p.target.findIndex((v, i) => !v && p.open[i]);
    const once = toggleCell(p, start, wrong);
    expect(once[wrong]).toBe(1);
    expect(toggleCell(p, once, wrong)).toEqual(start);
    expect(toggleCell(p, once, wrong, 1)).toBe(once);
  });
});
