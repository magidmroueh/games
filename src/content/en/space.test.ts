import { describe, expect, it } from 'vitest';
import { space } from './space';
import { INNER_PLANET_IDS, PLANET_IDS } from '../space.types';

const planets = PLANET_IDS.map((id) => space.planets[id]);

describe('space content', () => {
  it('has the eight planets, each with a name and positive numbers', () => {
    expect(Object.keys(space.planets).sort()).toEqual([...PLANET_IDS].sort());
    expect(new Set(planets.map((p) => p.name)).size).toBe(8);
    for (const p of planets) {
      expect(p.name).toMatch(/^[A-Z][a-z]+$/);
      for (const v of [p.distanceMkm, p.diameterKm, p.yearDays, p.gravity]) expect(v).toBeGreaterThan(0);
    }
    expect(INNER_PLANET_IDS).toEqual(PLANET_IDS.slice(0, 4));
  });

  it('lists the planets in order from the Sun, and farther planets have longer years', () => {
    for (let i = 1; i < planets.length; i++) {
      expect(planets[i]!.distanceMkm).toBeGreaterThan(planets[i - 1]!.distanceMkm);
      expect(planets[i]!.yearDays).toBeGreaterThan(planets[i - 1]!.yearDays);
    }
    expect(space.planets.earth.distanceMkm).toBeCloseTo(149.6, 1);
    expect(space.planets.earth.yearDays).toBeCloseTo(365.25, 0);
  });

  it('has the planets in the known order of size, all different', () => {
    const bySize = [...PLANET_IDS].sort((a, b) => space.planets[a].diameterKm - space.planets[b].diameterKm);
    expect(bySize).toEqual(['mercury', 'mars', 'venus', 'earth', 'neptune', 'uranus', 'saturn', 'jupiter']);
    expect(new Set(planets.map((p) => p.diameterKm)).size).toBe(8);
    expect(space.moon.diameterKm).toBeLessThan(space.planets.mercury.diameterKm);
  });

  it('has the surface gravity values, and only the rocky planets have solid ground', () => {
    expect(space.planets.earth.gravity).toBe(9.8);
    expect(space.moon.gravity).toBe(1.62);
    expect(space.planets.mars.gravity).toBe(3.7);
    expect(space.planets.jupiter.gravity).toBe(23.1);
    expect(PLANET_IDS.filter((id) => space.planets[id].solidGround)).toEqual([...INNER_PLANET_IDS]);
    expect(space.moon.solidGround).toBe(true);
  });

  it("has Earth's axial tilt and a sensible example latitude", () => {
    expect(space.earth.axialTilt).toBe(23.4);
    expect(space.earth.exampleLatitude).toBeGreaterThan(30);
    expect(space.earth.exampleLatitude).toBeLessThan(90 - space.earth.axialTilt);
  });
});
