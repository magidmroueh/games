import { describe, expect, it } from 'vitest';
import { dayHours, fromSun, generate, isDay, LATITUDE, leanFor, MIDNIGHT, NOON, skyAt, spinDone, TILT } from './generator';
import { LEVELS } from '~/lib/rng';

describe('day and night', () => {
  it('the side facing the Sun has day and the opposite side has night', () => {
    expect(isDay(NOON)).toBe(true);
    expect(isDay(MIDNIGHT)).toBe(false);
    for (let a = 0; a < 360; a += 5) {
      if (fromSun(a) === 90) continue; // exactly on the edge
      expect(isDay(a + 180)).toBe(!isDay(a));
    }
    expect(skyAt(NOON)).toBe('noon');
    expect(skyAt(MIDNIGHT)).toBe('night');
  });

  it('every puzzle can be solved and does not start solved', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        if (p.kind === 'spin') {
          expect(level).toBe(1);
          expect(spinDone(p.want, p.start)).toBe(false);
          expect(isDay(p.start)).toBe(p.want === 'night');
          expect(spinDone(p.want, p.want === 'day' ? NOON : MIDNIGHT)).toBe(true);
        } else if (p.kind === 'opposite') {
          expect(level).toBe(2);
          expect([...p.choices].sort()).toEqual(['evening', 'night', 'noon']);
          expect(p.choices.filter((c) => c === p.answer)).toHaveLength(1);
          // The other side of noon is night, the other side of midnight is noon.
          expect(p.answer).toBe(p.here === NOON ? 'night' : 'noon');
        } else {
          expect(level).toBe(3);
          expect(p.start).toBe(-p.target);
          const decl = p.target * TILT;
          const lat = p.hemisphere === 'north' ? LATITUDE : -LATITUDE;
          const h = dayHours(lat, decl);
          if (p.season === 'summer') expect(h).toBeGreaterThan(12);
          else expect(h).toBeLessThan(12);
        }
      }
  });

  it('days are longer in the hemisphere tilted toward the Sun', () => {
    expect(leanFor('summer', 'north')).toBe(1);
    expect(leanFor('summer', 'south')).toBe(-1);
    expect(leanFor('winter', 'north')).toBe(-1);
    expect(dayHours(LATITUDE, TILT)).toBeGreaterThan(15.5);
    expect(dayHours(LATITUDE, TILT)).toBeLessThan(16.5);
    expect(dayHours(-LATITUDE, TILT)).toBeCloseTo(24 - dayHours(LATITUDE, TILT), 6);
    expect(dayHours(LATITUDE, 0)).toBeCloseTo(12, 6);
    expect(dayHours(0, TILT)).toBeCloseTo(12, 6);
  });

  it('level 1 asks for both day and night; level 3 for both seasons and hemispheres', () => {
    const l1 = new Set(Array.from({ length: 30 }, (_, s) => generate(1, s)).map((p) => (p.kind === 'spin' ? p.want : '')));
    expect(l1.size).toBe(2);
    const l3 = new Set(Array.from({ length: 60 }, (_, s) => generate(3, s)).map((p) => (p.kind === 'tilt' ? `${p.season}-${p.hemisphere}` : '')));
    expect(l3.size).toBe(4);
  });
});
