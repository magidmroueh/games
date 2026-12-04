import { createRng, type Level } from '~/lib/rng';

export type Thing =
  | 'apple' | 'coin' | 'leaf' | 'rock' | 'cork' | 'key' | 'duck' | 'spoon'
  | 'woodCube' | 'metalCube' | 'foamCube' | 'stoneCube' | 'iceCube' | 'glassCube' | 'waxCube'
  | 'clayBall' | 'claySnake' | 'clayBoat' | 'foilBall' | 'foilBoat';

/** Does it float in fresh water? */
export const FLOATS: Record<Thing, boolean> = {
  apple: true, coin: false, leaf: true, rock: false, cork: true, key: false, duck: true, spoon: false,
  woodCube: true, metalCube: false, foamCube: true, stoneCube: false, iceCube: true, glassCube: false, waxCube: true,
  clayBall: false, claySnake: false, clayBoat: true, foilBall: false, foilBoat: true,
};

export const EVERYDAY: Thing[] = ['apple', 'coin', 'leaf', 'rock', 'cork', 'key', 'duck', 'spoon'];
export const CUBES: Thing[] = ['woodCube', 'metalCube', 'foamCube', 'stoneCube', 'iceCube', 'glassCube', 'waxCube'];
export const SHAPES: Record<'clay' | 'foil', Thing[]> = {
  clay: ['clayBall', 'claySnake', 'clayBoat'],
  foil: ['foilBall', 'foilBoat'],
};

export interface FloatPuzzle {
  /** Level 1–2: one thing to test. Level 3: shapes to choose from. */
  things: Thing[];
}

export function generate(level: Level, seed: number): FloatPuzzle {
  const rng = createRng(seed);
  if (level === 1) return { things: [rng.pick(EVERYDAY)] };
  if (level === 2) return { things: [rng.pick(CUBES)] };
  return { things: rng.shuffle(SHAPES[rng.chance(0.7) ? 'clay' : 'foil']) };
}

/** Level 3 is solved by finding the shape that floats. */
export const solution = (p: FloatPuzzle): Thing | null =>
  p.things.length > 1 ? (p.things.find((t) => FLOATS[t]) ?? null) : null;
