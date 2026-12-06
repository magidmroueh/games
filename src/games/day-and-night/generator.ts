import { createRng, type Level } from '~/lib/rng';
import { content } from '~/content';

/**
 * Seen from above the North Pole with the Sun to the left. A town's angle is in degrees,
 * counter-clockwise from the right (maths convention), so 180° faces the Sun (noon) and
 * 0° faces away from it (midnight). Earth spins counter-clockwise seen from above the North Pole.
 */
export const NOON = 180;
export const MIDNIGHT = 0;

export const norm = (deg: number) => ((deg % 360) + 360) % 360;
/** How far a town is from facing the Sun straight on, 0–180°. */
export const fromSun = (deg: number) => {
  const d = Math.abs(norm(deg) - NOON);
  return Math.min(d, 360 - d);
};
/** The half of the Earth facing the Sun has day; the other half has night. */
export const isDay = (deg: number) => fromSun(deg) < 90;

/** To count as "in the day" or "in the night", the town must be clearly past the edge. */
export const MARGIN = 15;
export type Want = 'day' | 'night';
export const spinDone = (want: Want, deg: number) => (want === 'day' ? fromSun(deg) <= 90 - MARGIN : fromSun(deg) >= 90 + MARGIN);

/** Pictures of the sky: sun high (noon), sun on the horizon (evening), moon and stars (night). */
export type Sky = 'noon' | 'evening' | 'night';
export const skyAt = (deg: number): Sky => (fromSun(deg) < 60 ? 'noon' : fromSun(deg) <= 120 ? 'evening' : 'night');

/** +1: the North Pole leans toward the Sun; −1: it leans away. */
export type Lean = 1 | -1;
export type Hemisphere = 'north' | 'south';
export type Season = 'summer' | 'winter';

/** The North leans toward the Sun in northern summer, which is southern winter. */
export const leanFor = (season: Season, hemisphere: Hemisphere): Lean =>
  (season === 'summer') === (hemisphere === 'north') ? 1 : -1;

/**
 * Hours of daylight at a latitude (degrees, + north) when the Sun is over latitude `declination`:
 * cos H = −tan φ · tan δ, day = 2H in hours (no atmosphere bending the light).
 */
export function dayHours(latitude: number, declination: number): number {
  const rad = Math.PI / 180;
  const c = -Math.tan(latitude * rad) * Math.tan(declination * rad);
  return (24 * Math.acos(Math.max(-1, Math.min(1, c)))) / Math.PI;
}

export type DayNightPuzzle =
  | { kind: 'spin'; want: Want; start: number }
  | { kind: 'opposite'; here: number; choices: Sky[]; answer: Sky }
  | { kind: 'tilt'; season: Season; hemisphere: Hemisphere; target: Lean; start: Lean };

export const TILT = content.space.earth.axialTilt;
export const LATITUDE = content.space.earth.exampleLatitude;

export function generate(level: Level, seed: number): DayNightPuzzle {
  const rng = createRng(seed);
  if (level === 1) {
    const want: Want = rng.chance(0.5) ? 'day' : 'night';
    // Start well inside the other half, so there is something to spin.
    const off = rng.int(0, 4) * 10;
    const sign = rng.chance(0.5) ? 1 : -1;
    const start = norm(want === 'day' ? MIDNIGHT + sign * off : NOON + sign * off);
    return { kind: 'spin', want, start };
  }
  if (level === 2) {
    const here = rng.chance(0.5) ? NOON : MIDNIGHT;
    const answer = skyAt(here + 180);
    return { kind: 'opposite', here, answer, choices: rng.shuffle<Sky>(['noon', 'evening', 'night']) };
  }
  const season: Season = rng.chance(0.5) ? 'summer' : 'winter';
  const hemisphere: Hemisphere = rng.chance(0.5) ? 'north' : 'south';
  const target = leanFor(season, hemisphere);
  return { kind: 'tilt', season, hemisphere, target, start: (-target) as Lean };
}
