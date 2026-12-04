import { describe, expect, it } from 'vitest';
import { balances, generate, tilt } from './generator';

describe('cloud scale', () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: exactly one choice levels the scale, and it starts out of balance`, () => {
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        expect(p.x).toBeGreaterThan(0);
        expect(balances(p, p.x)).toBe(true);
        expect(p.choices).toHaveLength(3);
        expect(p.choices.filter((c) => balances(p, c))).toHaveLength(1);
        // With an empty "?" (weight 0) the scale tips: something to discover.
        expect(tilt(p, 0)).not.toBe(0);
        for (const s of [p.left, p.right]) expect(s.blocks).toBeLessThanOrEqual(20);
        expect(p.left.items === 0 || p.right.items === 0).toBe(true);
      }
    });
  }

  it('rounds vary: items and sides change', () => {
    const items = new Set<string>();
    const sides = new Set<string>();
    for (let seed = 0; seed < 200; seed++) {
      const p = generate(3, seed);
      items.add(p.item);
      sides.add(p.left.items > 0 ? 'left' : 'right');
    }
    expect(items.size).toBe(4);
    expect(sides.size).toBe(2);
  });
});
