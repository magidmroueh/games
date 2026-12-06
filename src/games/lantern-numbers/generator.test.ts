import { describe, expect, it } from 'vitest';
import { generate, initialState, isSolved, litOf, nextSafeMove, total, valuesFor } from './generator';
import { LEVELS } from '~/lib/rng';

describe('lantern numbers', () => {
  it('every target can be lit in exactly one way, within the level range', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        const max = 2 ** p.values.length - 1;
        expect(p.values).toEqual(valuesFor(level + 3));
        expect(p.target).toBeGreaterThanOrEqual(1);
        expect(p.target).toBeLessThanOrEqual(max);
        // exactly one pattern of lit lanterns makes the target
        let ways = 0;
        for (let mask = 0; mask <= max; mask++) if (total(p.values, litOf(p.values, mask)) === p.target) ways++;
        expect(ways).toBe(1);
        if (p.mode === 'read') {
          expect(p.choices).toHaveLength(3);
          expect(new Set(p.choices).size).toBe(3);
          expect(p.choices).toContain(p.target);
        }
        if (p.mode === 'add') expect(p.rows![0] + p.rows![1]).toBe(p.target);
      }
  });

  it('hints light the right lanterns and never give a choice answer away', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 200; seed++) {
        const p = generate(level, seed);
        let s = { ...initialState(p), lit: p.values.map((_, i) => (seed + i) % 3 === 0) };
        for (let k = 0; k < 10 && !isSolved(p, s); k++) {
          const m = nextSafeMove(p, s);
          if (p.mode === 'read') {
            if (m) {
              expect(m.kind).toBe('eliminate');
              if (m.kind === 'eliminate') {
                expect(m.choice).not.toBe(p.target);
                s = { ...s, tried: [...s.tried, m.choice] };
              }
            } else break;
          } else {
            expect(m?.kind).toBe('toggle');
            if (m?.kind === 'toggle') s = { ...s, lit: s.lit.map((v, i) => (i === m.index ? !v : v)) };
          }
        }
        if (p.mode === 'read') expect(p.choices!.filter((c) => !s.tried.includes(c)).length).toBeGreaterThanOrEqual(2);
        else expect(isSolved(p, s)).toBe(true);
      }
  });
});
