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

export interface GeographyContent {
  compass: CompassContent;
}
