import { describe, expect, it } from 'vitest';
import { airTime, byHeight, generate, jumpHeight, roundRatio, timesHigher, world } from './generator';
import { LEVELS } from '~/lib/rng';
import { content } from '~/content';
import { WORLD_IDS } from '~/content/space.types';

const g = { earth: content.space.planets.earth.gravity, moon: content.space.moon.gravity, mars: content.space.planets.mars.gravity, jupiter: content.space.planets.jupiter.gravity };

describe('gravity hop', () => {
  it('takes gravity from the data and makes heights proportional to 1/g', () => {
    for (const id of WORLD_IDS) {
      expect(world(id).gravity).toBe(g[id]);
      expect(jumpHeight(id, 30)).toBeCloseTo((30 * g.earth) / g[id], 9);
      expect(jumpHeight(id, 30) * g[id]).toBeCloseTo(30 * g.earth, 9);
      expect(airTime(id, 900) / 900).toBeCloseTo(g.earth / g[id], 9);
    }
    expect(jumpHeight('earth', 30)).toBeCloseTo(30, 9);
  });

  it('computes the ratios: about 6 times higher on the Moon, about 2.6 times on Mars', () => {
    expect(timesHigher('moon', 'earth')).toBeCloseTo(g.earth / g.moon, 9);
    expect(timesHigher('moon', 'earth')).toBeCloseTo(6.05, 2);
    expect(roundRatio(timesHigher('moon', 'earth'))).toBe(6);
    expect(timesHigher('mars', 'earth')).toBeCloseTo(2.65, 2);
    expect(roundRatio(timesHigher('mars', 'earth'))).toBe(2.6);
    expect(timesHigher('jupiter', 'earth')).toBeLessThan(1);
  });

  it('orders the jumps Moon, Mars, Earth, Jupiter from highest to lowest', () => {
    expect(byHeight(['jupiter', 'earth', 'moon', 'mars'])).toEqual(['moon', 'mars', 'earth', 'jupiter']);
  });

  it('every puzzle has exactly one right answer', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        if (p.kind === 'compare') {
          expect(level).toBe(1);
          expect([p.reference, p.world].sort()).toEqual(['earth', 'moon']);
          expect(p.answer).toBe(p.world === 'moon' ? 'higher' : 'lower');
        } else if (p.kind === 'order') {
          expect(level).toBe(2);
          expect([...p.worlds].sort()).toEqual(['earth', 'jupiter', 'mars', 'moon']);
          expect(p.worlds).not.toEqual(p.answer);
          expect(p.answer).toEqual(['moon', 'mars', 'earth', 'jupiter']);
          // All heights differ, so only one order is right.
          expect(new Set(p.worlds.map((w) => jumpHeight(w, 1))).size).toBe(4);
        } else {
          expect(level).toBe(3);
          expect(p.choices).toHaveLength(3);
          expect(new Set(p.choices).size).toBe(3);
          expect(p.choices.filter((c) => c === p.answer)).toHaveLength(1);
          expect(p.answer).toBe(roundRatio(timesHigher(p.world, p.reference)));
          for (const c of p.choices) {
            expect(c).toBeLessThan(20);
            if (c !== p.answer) expect(Math.max(c, p.answer) / Math.min(c, p.answer)).toBeGreaterThanOrEqual(1.6);
          }
        }
      }
  });

  it('level 1 asks both ways round; level 3 uses the Moon and Mars', () => {
    const l1 = new Set(Array.from({ length: 30 }, (_, s) => generate(1, s)).map((p) => (p.kind === 'compare' ? p.answer : '')));
    expect(l1.size).toBe(2);
    const l3 = new Set(Array.from({ length: 30 }, (_, s) => generate(3, s)).map((p) => (p.kind === 'times' ? p.world : '')));
    expect([...l3].sort()).toEqual(['mars', 'moon']);
  });
});
