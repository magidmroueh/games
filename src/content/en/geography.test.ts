import { describe, expect, it } from 'vitest';
import { geography } from './geography';
import { DIRECTIONS, LANDMARK_IDS, TREASURE_IDS } from '../geography.types';

const allDistinct = (xs: string[]) => new Set(xs).size === xs.length;

describe('geography content', () => {
  it('names every compass direction, landmark and treasure, once each', () => {
    const c = geography.compass;
    for (const d of DIRECTIONS) expect(c.directions[d]).toMatch(/^[a-z-]+$/);
    for (const id of LANDMARK_IDS) expect(c.landmarks[id]).toMatch(/^the /);
    for (const id of TREASURE_IDS) expect(c.treasures[id]).toMatch(/^an? /);
    expect(allDistinct(Object.values(c.directions))).toBe(true);
    expect(allDistinct(Object.values(c.landmarks))).toBe(true);
    expect(allDistinct(Object.values(c.treasures))).toBe(true);
  });

  it('in-between directions join their two neighbours', () => {
    const d = geography.compass.directions;
    expect(d.NE).toBe(`${d.N}-${d.E}`);
    expect(d.SE).toBe(`${d.S}-${d.E}`);
    expect(d.SW).toBe(`${d.S}-${d.W}`);
    expect(d.NW).toBe(`${d.N}-${d.W}`);
  });
});
