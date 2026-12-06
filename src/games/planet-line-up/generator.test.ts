import { describe, expect, it } from 'vitest';
import { fits, generate, keyOf, pictureRadius, sortBy } from './generator';
import { LEVELS } from '~/lib/rng';
import { PLANET_IDS } from '~/content/space.types';

describe('planet line-up', () => {
  it('orders by distance, size and year as in the data', () => {
    expect(sortBy('distance', PLANET_IDS)).toEqual(['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']);
    expect(sortBy('year', PLANET_IDS)).toEqual(sortBy('distance', PLANET_IDS));
    expect(sortBy('size', PLANET_IDS)).toEqual(['mercury', 'mars', 'venus', 'earth', 'neptune', 'uranus', 'saturn', 'jupiter']);
  });

  it('every puzzle has exactly one correct order, and placing each planet in its place solves it', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        expect(p.order).toHaveLength(level === 1 ? 4 : 8);
        expect(p.mode).toBe(level === 3 ? p.mode : 'distance');
        if (level === 1) expect(p.order).toEqual(['mercury', 'venus', 'earth', 'mars']);
        // Strictly increasing keys: no ties, so no second order is possible.
        for (let i = 1; i < p.order.length; i++) expect(keyOf(p.mode, p.order[i]!)).toBeGreaterThan(keyOf(p.mode, p.order[i - 1]!));
        // Each planet fits exactly one place.
        for (const id of p.tray) expect(p.order.filter((_, place) => fits(p, id, place))).toHaveLength(1);
        expect([...p.tray].sort()).toEqual([...p.order].sort());
        expect(p.tray).not.toEqual(p.order);
        const placed = p.order.map((_, place) => p.tray.find((id) => fits(p, id, place)));
        expect(placed).toEqual(p.order);
      }
  });

  it('level 3 has both size and year puzzles', () => {
    const modes = new Set(Array.from({ length: 40 }, (_, s) => generate(3, s).mode));
    expect([...modes].sort()).toEqual(['size', 'year']);
  });

  it('draws bigger planets bigger', () => {
    for (const level of LEVELS) {
      const p = generate(level, 1);
      const r = sortBy('size', p.order).map((id) => pictureRadius(id, p.order));
      for (let i = 1; i < r.length; i++) expect(r[i]!).toBeGreaterThan(r[i - 1]!);
      expect(r[0]).toBeCloseTo(7);
      expect(r[r.length - 1]).toBeCloseTo(19);
    }
  });
});
