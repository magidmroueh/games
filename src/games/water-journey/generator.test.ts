import { describe, expect, it } from 'vitest';
import { fits, generate, SLOT_POS, STEPS_BY_LEVEL } from './generator';

describe("water's journey", () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: tiles are a shuffle of the slots, and each slot takes exactly one tile`, () => {
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        expect([...p.tiles].sort()).toEqual([...p.slots].sort());
        expect(p.tiles).not.toEqual(p.slots);
        for (const slot of p.slots) expect(p.tiles.filter((t) => fits(t, slot))).toHaveLength(1);
      }
    });
  }

  it('has 3, 4 and 6 steps, and level 3 adds groundwater and plants', () => {
    expect(STEPS_BY_LEVEL[1]).toHaveLength(3);
    expect(STEPS_BY_LEVEL[2]).toHaveLength(4);
    expect(STEPS_BY_LEVEL[3]).toEqual(expect.arrayContaining(['groundwater', 'plants']));
  });

  it('slots do not overlap', () => {
    const pts = Object.values(SLOT_POS);
    for (const a of pts) for (const b of pts) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(20);
  });
});
