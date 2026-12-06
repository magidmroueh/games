/** Types for the Geography topic's content (see src/content/README.md). */

/** Compass directions, clockwise from north. */
export const DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
export type Direction = (typeof DIRECTIONS)[number];

/** Landmarks drawn on the compass-walk map. Each id has its own picture in the game's art. */
export const LANDMARK_IDS = ['tree', 'house', 'pond', 'rock', 'flowers', 'tent', 'well', 'bridge'] as const;
export type LandmarkId = (typeof LANDMARK_IDS)[number];

/** Things hidden on the compass-walk map. */
export const TREASURE_IDS = ['kite', 'nest', 'chest'] as const;
export type TreasureId = (typeof TREASURE_IDS)[number];

export interface CompassContent {
  /** Lower-case direction words, e.g. N → "north", NE → "north-east". */
  directions: Record<Direction, string>;
  /** Short names with an article, e.g. "the tree". */
  landmarks: Record<LandmarkId, string>;
  /** Names with an article, e.g. "a kite". */
  treasures: Record<TreasureId, string>;
}

/** The seven continents, as taught in the seven-continent model. */
export const CONTINENT_IDS = ['africa', 'antarctica', 'asia', 'europe', 'north-america', 'oceania', 'south-america'] as const;
export type ContinentId = (typeof CONTINENT_IDS)[number];

/** The five oceans. */
export const OCEAN_IDS = ['pacific', 'atlantic', 'indian', 'southern', 'arctic'] as const;
export type OceanId = (typeof OCEAN_IDS)[number];

/** The twelve largest countries of Europe (see `world.europe` for how they were chosen). */
export const EUROPE_COUNTRY_IDS = [
  'ukraine', 'france', 'spain', 'sweden', 'germany', 'finland', 'norway', 'poland', 'italy', 'united-kingdom', 'romania', 'belarus',
] as const;
export type EuropeCountryId = (typeof EUROPE_COUNTRY_IDS)[number];

export interface Ocean {
  /** Full name, e.g. "Pacific Ocean". */
  name: string;
  /** The word shown on the label, e.g. "Pacific". */
  short: string;
  /** [longitude, latitude] of an open-water spot for the label on the world map. */
  label: readonly [number, number];
}

export interface EuropeCountry {
  name: string;
  /** Area in square kilometres (land and inland water). */
  area: number;
}

export interface WorldContent {
  continents: Record<ContinentId, string>;
  oceans: Record<OceanId, Ocean>;
  /** Largest first. */
  europe: Record<EuropeCountryId, EuropeCountry>;
}

/** Things that appear in the bird's-eye-view scenes, each drawn from the side and from above. */
export const SCENE_OBJECT_IDS = ['tree', 'house', 'car', 'tent', 'pond', 'rock'] as const;
export type SceneObjectId = (typeof SCENE_OBJECT_IDS)[number];

export interface BirdsEyeContent {
  /** Names with an article, e.g. "a tree". */
  objects: Record<SceneObjectId, string>;
}

export interface GeographyContent {
  compass: CompassContent;
  world: WorldContent;
  birdsEye: BirdsEyeContent;
}
