import { describe, expect, it } from 'vitest';
import { expand, generate, sail, shortestPath } from './generator';

describe('paper boat', () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: the shortest route fits in the plan and really reaches the flag`, () => {
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        const route = shortestPath(p.size, p.start, p.flag, p.pads);
        expect(route).not.toBeNull();
        expect(route!.length).toBe(p.shortest);
        expect(route!.length).toBeLessThanOrEqual(p.slots);
        const run = sail(p, route!);
        expect(run.arrived).toBe(true);
        expect(run.bumped).toBe(false);
      }
    });
  }

  it('level 1 is a 3×3 pond with no lily pads; levels 2–3 are 5×5 with pads', () => {
    for (let seed = 0; seed < 100; seed++) {
      expect(generate(1, seed).size).toBe(3);
      expect(generate(1, seed).pads).toHaveLength(0);
      expect(generate(2, seed).size).toBe(5);
      expect(generate(2, seed).pads.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('repeat loops everything before it', () => {
    expect(expand(['right', 'down', 'repeat'])).toEqual(['right', 'down', 'right', 'down']);
    expect(generate(3, 1).allowRepeat).toBe(true);
  });

  it('bumping a lily pad stops the boat', () => {
    const p = { size: 3, start: { x: 0, y: 0 }, flag: { x: 2, y: 0 }, pads: [{ x: 1, y: 0 }], slots: 4, allowRepeat: false, shortest: 4 };
    expect(sail(p, ['right']).bumped).toBe(true);
    expect(sail(p, ['down', 'right', 'right', 'up']).arrived).toBe(true);
  });
});
