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
        for (const s of [p.left, p.right]) expect(s.blocks).toBeLessThanOrEqual(30);
      }
    });
  }

  it('rounds vary: items, sides, and both-sides puzzles at level 3', () => {
    const items = new Set<string>();
    const sides = new Set<string>();
    let bothSides = 0;
    for (let seed = 0; seed < 200; seed++) {
      const p = generate(3, seed);
      items.add(p.item);
      sides.add(p.left.items > p.right.items ? 'left' : 'right');
      if (p.left.items > 0 && p.right.items > 0) bothSides++;
    }
    expect(items.size).toBe(4);
    expect(sides.size).toBe(2);
    expect(bothSides).toBeGreaterThan(20);
  });
});
