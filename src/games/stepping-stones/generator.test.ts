import { describe, expect, it } from 'vitest';
import { apply, generate, initialState, isSolved, nextSafeMove, reachable, routesTo, type StoneState } from './generator';
import { LEVELS } from '~/lib/rng';

describe('stepping stones', () => {
  it('exactly one route lands on the target, and no route ever goes negative or fractional', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        expect(reachable(p.start, p.layers, p.max)).not.toBeNull();
        expect(routesTo(p.start, p.layers, p.target)).toEqual([p.route]);
        if (level === 1) {
          expect(p.layers).toHaveLength(2);
          p.layers.forEach((l) => expect(l).toHaveLength(2));
          p.layers.flat().forEach((o) => expect(['+', '-']).toContain(o.kind));
        }
        if (level === 2) {
          expect(p.layers).toHaveLength(3);
          p.layers.flat().forEach((o) => expect(o.kind).not.toBe('÷'));
        }
        if (p.mode === 'start') {
          expect(p.starts).toHaveLength(3);
          expect(new Set(p.starts).size).toBe(3);
          for (const s of p.starts!) {
            expect(reachable(s, p.layers, p.max)).not.toBeNull();
            expect(routesTo(s, p.layers, p.target).length).toBe(s === p.start ? 1 : 0);
          }
        }
      }
  });

  it('division only appears where it always divides evenly', () => {
    for (let seed = 0; seed < 300; seed++) {
      const p = generate(3, seed);
      const sets = reachable(p.start, p.layers, p.max)!;
      p.layers.forEach((layer, i) => layer.forEach((op) => sets[i]!.forEach((v) => expect(Number.isInteger(apply(v, op))).toBe(true))));
    }
  });

  it('following hints from any wrong route reaches the target', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 100; seed++) {
        const p = generate(level, seed);
        let s: StoneState = { ...initialState(p), picks: p.layers.map((l, i) => (i % 2 ? l.length - 1 : 0)) };
        for (let k = 0; k < 10 && !isSolved(p, s); k++) {
          const h = nextSafeMove(p, s);
          if (!h) break;
          if (h.kind === 'stone') {
            expect(h.stone).toBe(p.route[h.layer]);
            s = { ...s, picks: s.picks.map((v, i) => (i === h.layer ? h.stone : i > h.layer ? null : v)) };
          } else {
            expect(h.start).not.toBe(p.start);
            s = { ...s, tried: [...s.tried, h.start] };
          }
        }
        if (p.mode === 'route') expect(isSolved(p, s)).toBe(true);
      }
  });
});
