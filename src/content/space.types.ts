/** Types for the Space topic's content (see src/content/README.md). */

/** The eight planets, in order from the Sun. */
export const PLANET_IDS = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'] as const;
export type PlanetId = (typeof PLANET_IDS)[number];

/** The four inner (rocky) planets, in order from the Sun. */
export const INNER_PLANET_IDS = ['mercury', 'venus', 'earth', 'mars'] as const satisfies readonly PlanetId[];

export interface Planet {
  name: string;
  /** Mean distance from the Sun, in millions of km. */
  distanceMkm: number;
  /** Diameter at the equator, in km. */
  diameterKm: number;
  /** Length of one year (one trip round the Sun), in Earth days. */
  yearDays: number;
  /** Gravity at the surface, in m/s². For the giant planets, at the top of the clouds. */
  gravity: number;
  /** Whether there is solid ground to stand on. */
  solidGround: boolean;
}

/** Worlds the jumping figure visits in Gravity hop. */
export const WORLD_IDS = ['earth', 'moon', 'mars', 'jupiter'] as const;
export type WorldId = (typeof WORLD_IDS)[number];

export interface World {
  /** Short name for labels, e.g. "Moon". */
  name: string;
  /** Name inside a sentence, e.g. "the Moon", "Mars". */
  inSentence: string;
  /** Gravity at the surface, in m/s². */
  gravity: number;
  solidGround: boolean;
}

export interface EarthFacts {
  /** Tilt of Earth's axis, in degrees. */
  axialTilt: number;
  /** Latitude (degrees north or south) of the example towns in Day and night, level 3. */
  exampleLatitude: number;
}

export interface SpaceContent {
  planets: Record<PlanetId, Planet>;
  moon: { name: string; inSentence: string; diameterKm: number; gravity: number; solidGround: boolean };
  earth: EarthFacts;
}
