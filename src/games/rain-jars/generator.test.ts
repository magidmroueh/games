import { describe, expect, it } from 'vitest';
import { applyMove, generate, isGoal, MOVE_RANGE, solve, type JarState } from './generator';

describe('rain jars', () => {
  it('level 1: the mark is always inside the jar and reachable one drop at a time', () => {
    for (let seed = 0; seed < 300; seed++) {
      const p = generate(1, seed);
      if (p.kind !== 'line') throw new Error('expected line puzzle');
      expect(p.mark).toBeGreaterThan(0);
      expect(p.mark).toBeLessThan(p.capacity);
      expect(p.start).toBeLessThanOrEqual(p.capacity);
      expect(p.start).not.toBe(p.mark);
    }
  });

  for (const level of [2, 3] as const) {
    it(`level ${level}: every puzzle is solvable within its move range, replaying the solution`, () => {
      for (let seed = 0; seed < 200; seed++) {
        const p = generate(level, seed);
        if (p.kind !== 'pour') throw new Error('expected pour puzzle');
        const path = solve(p.capacities, p.target);
        expect(path).not.toBeNull();
        expect(path!.length).toBe(p.minMoves);
        expect(p.minMoves).toBeGreaterThanOrEqual(MOVE_RANGE[level][0]);
        expect(p.minMoves).toBeLessThanOrEqual(MOVE_RANGE[level][1]);
        let s: JarState = [0, 0];
        for (const mv of path!) s = applyMove(s, p.capacities, mv);
        expect(isGoal(s, p.target)).toBe(true);
      }
    });
  }

  it('solves the classic 5 and 3 make 4 in 6 moves', () => {
    expect(solve([5, 3], 4)?.length).toBe(6);
  });

  it('pouring never overflows', () => {
    expect(applyMove([5, 1], [5, 3], { type: 'pour', from: 0, to: 1 })).toEqual([3, 3]);
  });
});
