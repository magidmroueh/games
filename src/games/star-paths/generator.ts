import { createRng, type Level } from '~/lib/rng';
import { addScattered, wanderPath, type Pt } from '~/lib/geometry';

export interface Star extends Pt {
  id: number;
  value: number;
  /** A star that is not part of the counting path. */
  decoy: boolean;
}

export interface StarPuzzle {
  mode: 'up' | 'skip' | 'back';
  step: number;
  /** Values to tap, in order. */
  order: number[];
  stars: Star[];
}

export const MIN_STAR_DIST = 0.2;

export function generate(level: Level, seed: number): StarPuzzle {
  const rng = createRng(seed);
  let mode: StarPuzzle['mode'] = 'up';
  let step = 1;
  let order: number[];

  if (level === 1) {
    const len = rng.int(5, 8);
    const start = rng.int(1, 10 - len + 1);
    order = Array.from({ length: len }, (_, i) => start + i);
  } else if (level === 2) {
    mode = 'skip';
    step = rng.pick([2, 5, 10]);
    const len = rng.int(5, 7);
    order = Array.from({ length: len }, (_, i) => step * (i + 1));
  } else {
    step = rng.pick([3, 4, 6, 7]);
    const len = rng.int(5, 7);
    const startMult = rng.int(1, 4);
    order = Array.from({ length: len }, (_, i) => step * (startMult + i));
    if (rng.chance(0.4)) {
      mode = 'back';
      order.reverse();
    } else mode = 'skip';
  }

  const path = wanderPath(rng, order.length, MIN_STAR_DIST);
  const stars: Star[] = path.map((p, i) => ({ ...p, id: i, value: order[i]!, decoy: false }));

  if (level > 1) {
    // Decoys: numbers that are close but not on the counting path.
    const max = Math.max(...order);
    const candidates = Array.from({ length: max + step }, (_, i) => i + 1).filter(
      (v) => !order.includes(v) && v % step !== 0,
    );
    const values = rng.shuffle(candidates).slice(0, 2);
    const spots = addScattered(rng, path, values.length, MIN_STAR_DIST);
    spots.forEach((p, i) => stars.push({ ...p, id: stars.length, value: values[i]!, decoy: true }));
  }

  return { mode, step, order, stars };
}

/** Pure check used by tests: every value is reachable, unique, and evenly stepped. */
export function isSolvable(p: StarPuzzle): boolean {
  const values = p.stars.map((s) => s.value);
  if (new Set(values).size !== values.length) return false;
  if (!p.order.every((v) => values.includes(v))) return false;
  const dir = p.mode === 'back' ? -1 : 1;
  for (let i = 1; i < p.order.length; i++) {
    if (p.order[i]! - p.order[i - 1]! !== dir * p.step) return false;
  }
  return p.stars.every((s) => s.x >= 0.05 && s.x <= 0.95 && s.y >= 0.05 && s.y <= 0.95);
}
