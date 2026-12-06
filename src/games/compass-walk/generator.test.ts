import { describe, expect, it } from 'vitest';
import { EIGHT, FOUR, SIZE, VEC, generate, gridRef, isValid, progress, same, walk } from './generator';
import { LEVELS } from '~/lib/rng';

describe('compass walk', () => {
  it('every puzzle stays on the map and its steps lead to the hidden spot', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        expect(isValid(p)).toBe(true);
        const path = walk(p.start, p.steps);
        // Walking one square at a time, each move matches the current step's direction.
        for (let n = 0; n + 1 < path.length; n++) {
          const { step } = progress(p.steps, n);
          const [dx, dy] = VEC[p.steps[step]!.dir];
          expect(path[n + 1]).toEqual({ x: path[n]!.x + dx, y: path[n]!.y + dy });
        }
        expect(same(path[path.length - 1]!, p.end)).toBe(true);
        expect(same(p.start, p.end)).toBe(false);
        for (const c of path) {
          expect(c.x).toBeGreaterThanOrEqual(0);
          expect(c.y).toBeLessThan(SIZE);
        }
      }
  });

  it('follows the level rules', () => {
    for (let seed = 0; seed < 500; seed++) {
      const a = generate(1, seed);
      expect(a.steps).toHaveLength(2);
      expect(a.steps.every((s) => FOUR.includes(s.dir))).toBe(true);
      expect(a.startByRef).toBe(false);
      const b = generate(2, seed);
      expect(b.steps).toHaveLength(4);
      expect(b.steps.every((s) => FOUR.includes(s.dir))).toBe(true);
      const c = generate(3, seed);
      expect(c.startByRef).toBe(true);
      expect(c.steps.every((s) => EIGHT.includes(s.dir))).toBe(true);
      expect(c.steps.some((s) => s.dir.length === 2)).toBe(true);
      for (const p of [a, b, c]) {
        expect(p.steps.every((s) => s.count >= 1 && s.count <= 3)).toBe(true);
        expect(new Set(p.landmarks.map((l) => l.id)).size).toBe(p.landmarks.length);
        expect(new Set(p.landmarks.map(gridRef)).size).toBe(p.landmarks.length);
      }
    }
  });

  it('progress counts through the steps', () => {
    const steps = [{ dir: 'N' as const, count: 2 }, { dir: 'E' as const, count: 3 }];
    expect(progress(steps, 0)).toEqual({ step: 0, done: 0 });
    expect(progress(steps, 2)).toEqual({ step: 1, done: 0 });
    expect(progress(steps, 4)).toEqual({ step: 1, done: 2 });
    expect(progress(steps, 5)).toEqual({ step: 2, done: 0 });
  });

  it('grid references read column letter then row number', () => {
    expect(gridRef({ x: 1, y: 3 })).toBe('B4');
    expect(gridRef({ x: 0, y: 0 })).toBe('A1');
  });

  it('is deterministic', () => {
    expect(generate(3, 7)).toEqual(generate(3, 7));
  });
});
