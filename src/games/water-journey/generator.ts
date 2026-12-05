import { createRng, type Level } from '~/lib/rng';

export type Step = 'evaporation' | 'condensation' | 'precipitation' | 'collection' | 'groundwater' | 'plants';
export type Theme = 'day' | 'evening' | 'snowy' | 'lake';

export const STEPS_BY_LEVEL: Record<Level, Step[]> = {
  1: ['evaporation', 'condensation', 'precipitation'],
  2: ['evaporation', 'condensation', 'precipitation', 'collection'],
  3: ['evaporation', 'condensation', 'precipitation', 'collection', 'groundwater', 'plants'],
};

/** Slot positions on the landscape (% of the picture), sea on the right. Mirrored scenes flip x. */
const BASE_POS: Record<Step, { x: number; y: number }> = {
  condensation: { x: 50, y: 13 },
  precipitation: { x: 17, y: 34 },
  evaporation: { x: 83, y: 46 },
  plants: { x: 46, y: 50 },
  collection: { x: 82, y: 84 },
  groundwater: { x: 38, y: 87 },
};

export function slotPos(step: Step, mirrored: boolean) {
  const p = BASE_POS[step];
  return mirrored ? { x: 100 - p.x, y: p.y } : p;
}

/** One format: drag each step of the water cycle to its place on the landscape. */
export interface WaterPuzzle {
  theme: Theme;
  mirrored: boolean;
  slots: Step[];
  /** Tiles to drag, shuffled (never in slot order). */
  tiles: Step[];
}

export function generate(level: Level, seed: number): WaterPuzzle {
  const rng = createRng(seed);
  const slots = STEPS_BY_LEVEL[level];
  const theme = rng.pick<Theme>(['day', 'evening', 'snowy', 'lake']);
  const mirrored = rng.chance(0.5);
  let tiles = rng.shuffle(slots);
  if (tiles.every((s, i) => s === slots[i])) tiles = [...tiles.slice(1), tiles[0]!];
  return { theme, mirrored, slots, tiles };
}

export const fits = (tile: Step, slot: Step) => tile === slot;
