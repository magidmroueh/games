import { createRng, type Level } from '~/lib/rng';

export type Step = 'evaporation' | 'condensation' | 'precipitation' | 'collection' | 'groundwater' | 'plants';

export const STEPS_BY_LEVEL: Record<Level, Step[]> = {
  1: ['evaporation', 'condensation', 'precipitation'],
  2: ['evaporation', 'condensation', 'precipitation', 'collection'],
  3: ['evaporation', 'condensation', 'precipitation', 'collection', 'groundwater', 'plants'],
};

/** Where each step's slot sits on the landscape, in % of the picture. */
export const SLOT_POS: Record<Step, { x: number; y: number }> = {
  condensation: { x: 50, y: 13 },
  precipitation: { x: 17, y: 34 },
  evaporation: { x: 83, y: 46 },
  plants: { x: 46, y: 50 },
  collection: { x: 82, y: 84 },
  groundwater: { x: 38, y: 87 },
};

export interface WaterPuzzle {
  slots: Step[];
  /** The tray order of the tiles (a shuffle of the slots). */
  tiles: Step[];
}

export function generate(level: Level, seed: number): WaterPuzzle {
  const rng = createRng(seed);
  const slots = STEPS_BY_LEVEL[level];
  let tiles = rng.shuffle(slots);
  // Never present the tiles already in cycle order.
  if (tiles.every((s, i) => s === slots[i])) tiles = [...tiles.slice(1), tiles[0]!];
  return { slots, tiles };
}

export const fits = (tile: Step, slot: Step) => tile === slot;
