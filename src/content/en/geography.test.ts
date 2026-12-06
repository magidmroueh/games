import { describe, expect, it } from 'vitest';
import { geography } from './geography';
import { CONTINENT_IDS, DIRECTIONS, EUROPE_COUNTRY_IDS, LANDMARK_IDS, OCEAN_IDS, SCENE_OBJECT_IDS, TREASURE_IDS } from '../geography.types';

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

  it('names the seven continents and five oceans', () => {
    const w = geography.world;
    expect(Object.keys(w.continents).sort()).toEqual([...CONTINENT_IDS].sort());
    expect(allDistinct(Object.values(w.continents))).toBe(true);
    expect(Object.keys(w.oceans).sort()).toEqual([...OCEAN_IDS].sort());
    for (const id of OCEAN_IDS) {
      const o = w.oceans[id];
      expect(o.name).toBe(`${o.short} Ocean`);
      const [lon, lat] = o.label;
      expect(Math.abs(lon)).toBeLessThanOrEqual(180);
      expect(Math.abs(lat)).toBeLessThanOrEqual(90);
    }
  });

  it('lists the twelve largest countries of Europe, largest first, well above the next one', () => {
    const list = EUROPE_COUNTRY_IDS.map((id) => geography.world.europe[id]);
    expect(list).toHaveLength(12);
    expect(allDistinct(list.map((c) => c.name))).toBe(true);
    for (let i = 1; i < list.length; i++) expect(list[i]!.area).toBeLessThan(list[i - 1]!.area);
    // Greece, the 13th, has 131,957 km² (CIA World Factbook).
    expect(list[list.length - 1]!.area).toBeGreaterThan(131_957);
  });

  it('names every bird\'s-eye-view object once', () => {
    const o = geography.birdsEye.objects;
    expect(Object.keys(o).sort()).toEqual([...SCENE_OBJECT_IDS].sort());
    for (const id of SCENE_OBJECT_IDS) expect(o[id]).toMatch(/^an? [a-z]+$/);
    expect(allDistinct(Object.values(o))).toBe(true);
  });

  it('in-between directions join their two neighbours', () => {
    const d = geography.compass.directions;
    expect(d.NE).toBe(`${d.N}-${d.E}`);
    expect(d.SE).toBe(`${d.S}-${d.E}`);
    expect(d.SW).toBe(`${d.S}-${d.W}`);
    expect(d.NW).toBe(`${d.N}-${d.W}`);
  });
});
