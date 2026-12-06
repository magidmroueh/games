import { describe, expect, it } from 'vitest';
import { generate, lifts, pivots, smallestPush, working } from './generator';
import { LEVELS } from '~/lib/rng';

const SEEDS = 300;

describe('lever rule', () => {
  it('push × distance must be more than weight × distance', () => {
    expect(lifts(8, 2, 6, 3)).toBe(true); // 3 × 6 = 18 > 6 × 2 = 12
    expect(lifts(8, 4, 6, 3)).toBe(false); // 3 × 4 = 12 < 24
    expect(lifts(8, 4, 3, 3)).toBe(false); // 12 = 12: a balance does not lift
  });

  it('moving the pivot toward the crate only helps', () => {
    for (let w = 1; w < 20; w++)
      for (let push = 1; push < 12; push++) {
        const ok = working(8, w, push);
        if (ok.length) expect(ok).toEqual(pivots(8).slice(0, ok.length));
      }
  });
});

describe('lever puzzles', () => {
  it('every puzzle has a valid solution and starts unsolved', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < SEEDS; seed++) {
        const p = generate(level, seed);
        const push = p.pushes[p.answer]!;
        expect(working(p.n, p.weight, push).length).toBeGreaterThan(0);
        expect(lifts(p.n, p.start, p.weight, push)).toBe(false);
        expect(p.start).toBeGreaterThanOrEqual(1);
        expect(p.start).toBeLessThan(p.n);
      }
  });

  it('L1: two spots, exactly one lifts', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const p = generate(1, seed);
      expect(p.spots).toHaveLength(2);
      expect(p.spots.filter((s) => lifts(p.n, s, p.weight, p.pushes[0]!))).toHaveLength(1);
      expect(Math.abs(p.spots[0]! - p.spots[1]!)).toBeGreaterThanOrEqual(2);
    }
  });

  it('L2: some spots lift and some do not', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const p = generate(2, seed);
      expect(p.pushes).toHaveLength(1);
      const ok = working(p.n, p.weight, p.pushes[0]!);
      expect(ok.length).toBeGreaterThan(0);
      expect(ok.length).toBeLessThan(p.n - 1);
    }
  });

  it('L3: exactly one push is the smallest that works, and it is not the small one', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const p = generate(3, seed);
      expect(p.pushes).toHaveLength(3);
      expect([...p.pushes].sort((a, b) => a - b)).toEqual(p.pushes);
      expect(new Set(p.pushes).size).toBe(3);
      // Exactly one push works somewhere while every smaller push works nowhere.
      const smallestThatWorks = p.pushes.filter(
        (push, i) => working(p.n, p.weight, push).length > 0 && p.pushes.slice(0, i).every((q) => working(p.n, p.weight, q).length === 0),
      );
      expect(smallestThatWorks).toEqual([p.pushes[p.answer]]);
      expect(smallestPush(p)).toBe(p.answer);
      expect(p.answer).toBeGreaterThan(0);
      expect(working(p.n, p.weight, p.pushes[0]!)).toEqual([]);
      // Bigger pushes lift from at least as many spots.
      for (let i = p.answer + 1; i < 3; i++)
        expect(working(p.n, p.weight, p.pushes[i]!).length).toBeGreaterThanOrEqual(working(p.n, p.weight, p.pushes[p.answer]!).length);
    }
  });

  it('is deterministic', () => {
    expect(generate(3, 7)).toEqual(generate(3, 7));
  });
});
