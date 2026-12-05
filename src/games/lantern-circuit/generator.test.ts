import { describe, expect, it } from 'vitest';
import { allGlow, flow, generate } from './generator';
import { LEVELS } from '~/lib/rng';

describe('lantern circuit', () => {
  it('lanterns stay dark until every gap is filled (and the switch is on), then glow', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 200; seed++) {
        const p = generate(level, seed);
        expect(p.gaps).toHaveLength(level === 1 ? 1 : 3);
        expect([...p.tray].sort()).toEqual(p.gaps.map((g) => p.cells[g]!.conn).sort());
        const all = new Set(p.gaps);
        expect(allGlow(flow(p, new Set(), true))).toBe(false);
        expect(allGlow(flow(p, all, true))).toBe(true);
        if (p.hasSwitch) expect(allGlow(flow(p, all, false))).toBe(false);
      }
  });

  it('two lanterns in a row glow at half; side by side both glow full', () => {
    for (let seed = 0; seed < 100; seed++) {
      const p = generate(3, seed);
      const f = flow(p, new Set(p.gaps), true);
      const values = [...f.glow.values()];
      expect(values).toHaveLength(2);
      expect(values.every((v) => v === (p.arrangement === 'series' ? 0.5 : 1))).toBe(true);
    }
  });

  it('a parallel board never lights both lanterns while a gap is open', () => {
    for (let seed = 0; seed < 100; seed++) {
      const p = generate(3, seed);
      for (const g of p.gaps) {
        const partial = new Set(p.gaps.filter((x) => x !== g));
        expect(allGlow(flow(p, partial, true))).toBe(false);
      }
    }
  });
});
