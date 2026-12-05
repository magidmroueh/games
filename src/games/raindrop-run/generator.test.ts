import { describe, expect, it } from 'vitest';
import { allTilts, FLOOR, generate, run, solves, W } from './generator';
import { LEVELS } from '~/lib/rng';

describe('raindrop run', () => {
  it('every puzzle has a winning tilt, uses every ramp to win, and starts missing', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 200; seed++) {
        const p = generate(level, seed);
        expect(p.ramps).toHaveLength(level);
        const starts = p.ramps.map((r) => r.start);
        expect(solves(p, starts)).toBe(false);
        const wins = allTilts(p).filter((t) => solves(p, t));
        expect(wins.length).toBeGreaterThan(0);
        for (const t of wins) expect(run(p, t).touched).toHaveLength(level);
        for (const r of p.ramps) expect(r.angles.length === 3 || r.angles.length === 4).toBe(true);
      }
  });

  it('the run is deterministic and stays in the scene', () => {
    for (let seed = 0; seed < 100; seed++) {
      const p = generate(3, seed);
      const t = p.ramps.map((r) => r.start);
      expect(run(p, t)).toEqual(run(p, t));
      for (const [x, y] of run(p, allTilts(p).find((k) => solves(p, k))!).points) {
        expect(x).toBeGreaterThan(-1);
        expect(x).toBeLessThan(W + 1);
        expect(y).toBeLessThanOrEqual(FLOOR);
      }
    }
  });

  it('L3 has a gap between the cloud and the bucket', () => {
    for (let seed = 0; seed < 100; seed++) {
      const p = generate(3, seed);
      expect(p.gap).not.toBeNull();
      expect(p.gap!.to - p.gap!.from).toBeGreaterThanOrEqual(40);
      expect(p.bucketX < p.gap!.from || p.bucketX > p.gap!.to).toBe(true);
    }
  });
});
