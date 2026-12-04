import { createRng, withAnswer, type Level } from '~/lib/rng';

export type Step = 'evaporation' | 'condensation' | 'precipitation' | 'collection' | 'groundwater' | 'plants';
export type Theme = 'day' | 'evening' | 'snowy' | 'lake';
export type WaterKind = 'place' | 'gaps' | 'next';

export const STEPS_BY_LEVEL: Record<Level, Step[]> = {
  1: ['evaporation', 'condensation', 'precipitation'],
  2: ['evaporation', 'condensation', 'precipitation', 'collection'],
  3: ['evaporation', 'condensation', 'precipitation', 'collection', 'groundwater', 'plants'],
};

/** What happens next, per level. Only steps with a single clear "next" are asked about. */
export const NEXT: Record<Level, Partial<Record<Step, Step>>> = {
  1: { evaporation: 'condensation', condensation: 'precipitation', precipitation: 'evaporation' },
  2: { evaporation: 'condensation', condensation: 'precipitation', precipitation: 'collection', collection: 'evaporation' },
  3: {
    evaporation: 'condensation', condensation: 'precipitation', collection: 'evaporation',
    groundwater: 'collection', plants: 'condensation',
  },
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

export interface WaterPuzzle {
  kind: WaterKind;
  theme: Theme;
  mirrored: boolean;
  slots: Step[];
  /** Already in place when the round starts. */
  prefilled: Step[];
  /** Tiles to drag (place / gaps). */
  tiles: Step[];
  /** For "next": the step shown, and the choices. */
  from?: Step;
  answer?: Step;
  choices?: Step[];
}

export function generate(level: Level, seed: number): WaterPuzzle {
  const rng = createRng(seed);
  const slots = STEPS_BY_LEVEL[level];
  const theme = rng.pick<Theme>(['day', 'evening', 'snowy', 'lake']);
  const mirrored = rng.chance(0.5);
  const kind = rng.pick<WaterKind>(['place', 'gaps', 'next']);

  if (kind === 'next') {
    const from = rng.pick(Object.keys(NEXT[level]) as Step[]);
    const answer = NEXT[level][from]!;
    const others = rng.shuffle(STEPS_BY_LEVEL[level === 1 ? 2 : level].filter((s) => s !== answer && s !== from));
    return { kind, theme, mirrored, slots, prefilled: [], tiles: [], from, answer, choices: withAnswer(rng, answer, others) };
  }

  const prefillCount = kind === 'gaps' ? rng.int(1, slots.length - 2) : 0;
  const prefilled = rng.shuffle(slots).slice(0, prefillCount);
  let tiles = rng.shuffle(slots.filter((s) => !prefilled.includes(s)));
  const open = slots.filter((s) => !prefilled.includes(s));
  if (tiles.length > 1 && tiles.every((s, i) => s === open[i])) tiles = [...tiles.slice(1), tiles[0]!];
  return { kind, theme, mirrored, slots, prefilled, tiles };
}

export const fits = (tile: Step, slot: Step) => tile === slot;
