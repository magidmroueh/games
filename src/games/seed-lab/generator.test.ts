import { describe, expect, it } from 'vitest';
import { BLOOM, bestPots, generate, isFairTest, LIKES, simulate, type Light, type PotSettings, type Water } from './generator';

const WATERS: Water[] = [1, 2, 3];
const LIGHTS: Light[] = ['shade', 'sun'];

describe('seed lab', () => {
  it('only the favourite conditions bloom in time', () => {
    for (const species of ['sunflower', 'cactus', 'bluebell'] as const) {
      for (const water of WATERS)
        for (const light of LIGHTS) {
          const [stage] = simulate(species, [{ water, light }], 5);
          const fav = LIKES[species].water === water && LIKES[species].light === light;
          expect(stage! >= BLOOM).toBe(fav);
        }
    }
  });

  for (const level of [1, 2] as const) {
    it(`level ${level}: the plant does not bloom as set, but can bloom by changing what is editable`, () => {
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        expect(p.mode).toBe('bloom');
        expect(simulate(p.species, p.start, p.days).some((s) => s >= BLOOM)).toBe(false);
        const reachable: PotSettings[] = [];
        for (const water of p.editable.water ? WATERS : [p.start[0].water])
          for (const light of p.editable.light ? LIGHTS : [p.start[0].light]) reachable.push({ water, light });
        expect(simulate(p.species, reachable, p.days).some((s) => s >= BLOOM)).toBe(true);
        if (level === 1) expect(Number(p.editable.water) + Number(p.editable.light)).toBe(1);
      }
    });
  }

  it('level 3: a fair test is always possible and has a best pot', () => {
    for (let seed = 0; seed < 300; seed++) {
      const p = generate(3, seed);
      expect(p.mode).toBe('fair');
      expect(isFairTest(p.start, p.testVar!)).toBe(false);
      const pots: PotSettings[] =
        p.testVar === 'water'
          ? WATERS.map((water) => ({ water, light: p.start[0].light }))
          : [{ ...p.start[0], light: 'sun' }, { ...p.start[0], light: 'shade' }, { ...p.start[0], light: 'sun' }];
      expect(isFairTest(pots, p.testVar!)).toBe(true);
      expect(bestPots(p.species, pots, p.days).length).toBeGreaterThan(0);
    }
  });

  it('an unfair test is spotted', () => {
    const pots: PotSettings[] = [{ water: 1, light: 'sun' }, { water: 2, light: 'shade' }, { water: 3, light: 'sun' }];
    expect(isFairTest(pots, 'water')).toBe(false);
  });
});
