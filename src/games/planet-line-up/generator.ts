import { createRng, type Level } from '~/lib/rng';
import { content } from '~/content';
import { INNER_PLANET_IDS, PLANET_IDS, type PlanetId } from '~/content/space.types';

/** What the line is ordered by: nearest the Sun first, smallest first, or shortest year first. */
export type Mode = 'distance' | 'size' | 'year';

export interface LineUpPuzzle {
  mode: Mode;
  /** The one correct order: `order[i]` belongs in place i. */
  order: PlanetId[];
  /** The same planets, shuffled, waiting to be placed. */
  tray: PlanetId[];
}

const planets = content.space.planets;

/** The number the line is sorted by (smallest first). */
export function keyOf(mode: Mode, id: PlanetId): number {
  const p = planets[id];
  return mode === 'distance' ? p.distanceMkm : mode === 'size' ? p.diameterKm : p.yearDays;
}

export const sortBy = (mode: Mode, ids: readonly PlanetId[]): PlanetId[] =>
  [...ids].sort((a, b) => keyOf(mode, a) - keyOf(mode, b));

/** A planet fits a place only if it is the one that belongs there. */
export const fits = (p: LineUpPuzzle, planet: PlanetId, place: number) => p.order[place] === planet;

/**
 * Picture radius for a planet, in px, for a tile about 64 px wide. Real sizes run from 4879 km
 * (Mercury) to 142,984 km (Jupiter), 29 times bigger, too much for a phone; a log scale over the
 * planets in the puzzle keeps the order and keeps the small rocky planets visible.
 * Saturn's rings reach 1.7 × its radius.
 */
export function pictureRadius(id: PlanetId, ids: readonly PlanetId[], min = 7, max = 19): number {
  const logs = ids.map((x) => Math.log(planets[x].diameterKm));
  const lo = Math.min(...logs);
  const hi = Math.max(...logs);
  return min + ((Math.log(planets[id].diameterKm) - lo) / (hi - lo)) * (max - min);
}

export function generate(level: Level, seed: number): LineUpPuzzle {
  const rng = createRng(seed);
  const mode: Mode = level === 3 ? (rng.chance(0.5) ? 'size' : 'year') : 'distance';
  const ids: readonly PlanetId[] = level === 1 ? INNER_PLANET_IDS : PLANET_IDS;
  const order = sortBy(mode, ids);
  let tray = rng.shuffle(order);
  // The tray never starts in the right order already.
  while (tray.every((id, i) => id === order[i])) tray = rng.shuffle(order);
  return { mode, order, tray };
}
