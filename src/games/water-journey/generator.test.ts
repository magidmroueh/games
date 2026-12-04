import { describe, expect, it } from 'vitest';
import { fits, generate, NEXT, slotPos, STEPS_BY_LEVEL, type Step } from './generator';

describe("water's journey", () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: every round is solvable`, () => {
      for (let seed = 0; seed < 400; seed++) {
        const p = generate(level, seed);
        if (p.kind === 'next') {
          expect(NEXT[level][p.from!]).toBe(p.answer);
          expect(p.choices).toHaveLength(3);
          expect(p.choices!.filter((c) => c === p.answer)).toHaveLength(1);
          expect(p.choices).not.toContain(p.from);
        } else {
          expect([...p.prefilled, ...p.tiles].sort()).toEqual([...p.slots].sort());
          expect(p.tiles.length).toBeGreaterThanOrEqual(p.kind === 'gaps' ? 2 : p.slots.length);
          for (const slot of p.slots.filter((s) => !p.prefilled.includes(s)))
            expect(p.tiles.filter((t) => fits(t, slot))).toHaveLength(1);
        }
      }
    });
  }

  it('rounds vary: kinds, scenes and mirroring all change between seeds', () => {
    const looks = new Set<string>();
    const kinds = new Set<string>();
    for (let seed = 0; seed < 60; seed++) {
      const p = generate(2, seed);
      looks.add(`${p.theme}-${p.mirrored}-${p.kind}-${p.prefilled.join()}-${p.from ?? ''}`);
      kinds.add(p.kind);
    }
    expect(kinds).toEqual(new Set(['place', 'gaps', 'next']));
    expect(looks.size).toBeGreaterThan(30);
  });

  it('has 3, 4 and 6 steps, and level 3 adds groundwater and plants', () => {
    expect(STEPS_BY_LEVEL[1]).toHaveLength(3);
    expect(STEPS_BY_LEVEL[2]).toHaveLength(4);
    expect(STEPS_BY_LEVEL[3]).toEqual(expect.arrayContaining(['groundwater', 'plants']));
  });

  it('slots do not overlap, mirrored or not', () => {
    for (const mirrored of [false, true]) {
      const pts = (STEPS_BY_LEVEL[3] as Step[]).map((s) => slotPos(s, mirrored));
      for (const a of pts) for (const b of pts) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(20);
    }
  });
});
