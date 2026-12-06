import { createRng, type Level, type Rng } from '~/lib/rng';
import { SCENE_OBJECT_IDS, type SceneObjectId } from '~/content/geography.types';

/** Which side of the map the viewer stands on. On the map, north is up. */
export type Side = 'N' | 'E' | 'S' | 'W';
export const SIDES: readonly Side[] = ['N', 'E', 'S', 'W'];

/** An object on a top-down map: column and row in a 4 × 4 grid (row 0 is north). */
export interface Placed {
  id: SceneObjectId;
  col: number;
  row: number;
}

export type BirdPuzzle =
  | {
      /** L1/L2: see a side view (from the south), pick the matching map. */
      mode: 'pick-map';
      /** The side view, left to right. */
      scene: SceneObjectId[];
      /** Each map lists its objects west to east (all in one row). */
      options: SceneObjectId[][];
      answer: number;
    }
  | {
      /** L3: see a map and where the viewer stands, pick the matching side view. */
      mode: 'pick-view';
      map: Placed[];
      from: Side;
      /** Side views, left to right as the viewer sees them. */
      options: SceneObjectId[][];
      answer: number;
    };

export const GRID = 4;

/**
 * What a viewer standing on side `from` sees, left to right. Facing north from the south,
 * west is on the left; facing south from the north, east is on the left; facing east from
 * the west, north is on the left; facing west from the east, south is on the left.
 */
export function viewFrom(map: readonly Placed[], from: Side): SceneObjectId[] {
  const key: Record<Side, (p: Placed) => number> = {
    S: (p) => p.col,
    N: (p) => -p.col,
    W: (p) => p.row,
    E: (p) => -p.row,
  };
  return [...map].sort((a, b) => key[from](a) - key[from](b)).map((p) => p.id);
}

export const sameOrder = (a: readonly SceneObjectId[], b: readonly SceneObjectId[]) => a.length === b.length && a.every((x, i) => x === b[i]);
export const sameSet = (a: readonly SceneObjectId[], b: readonly SceneObjectId[]) => a.length === b.length && a.every((x) => b.includes(x));

/** Does option `i` match? L1 only asks which things are there; from L2 on, left and right matter. */
export function matches(p: BirdPuzzle, level: Level, option: readonly SceneObjectId[]): boolean {
  if (p.mode === 'pick-map') return level === 1 ? sameSet(option, p.scene) : sameOrder(option, p.scene);
  return sameOrder(option, viewFrom(p.map, p.from));
}

/** Adds distinct candidates until there are `count`, skipping any that `bad` rejects. */
function fill(rng: Rng, answer: SceneObjectId[], candidates: SceneObjectId[][], bad: (o: SceneObjectId[]) => boolean, count = 3) {
  const out = [answer];
  for (const c of candidates) {
    if (out.length >= count) break;
    if (!bad(c) && !out.some((o) => sameOrder(o, c))) out.push(c);
  }
  return out.length === count ? rng.shuffle(out) : null;
}

export function generate(level: Level, seed: number): BirdPuzzle {
  const rng = createRng(seed);
  for (;;) {
    if (level === 1) {
      const [a, b, c, d] = rng.shuffle(SCENE_OBJECT_IDS) as SceneObjectId[];
      const scene = [a!, b!];
      // Each wrong map swaps one thing for something that is not in the picture.
      const options = fill(rng, scene, [[a!, c!], [d!, b!], [c!, d!]], (o) => sameSet(o, scene));
      if (!options) continue;
      return { mode: 'pick-map', scene, options, answer: options.findIndex((o) => sameOrder(o, scene)) };
    }
    if (level === 2) {
      const scene = rng.shuffle(SCENE_OBJECT_IDS).slice(0, 4);
      // Same things, wrong places: the mirror image (left and right swapped) and one swap of neighbours.
      const k = rng.int(0, 2);
      const swapped = scene.slice();
      [swapped[k], swapped[k + 1]] = [swapped[k + 1]!, swapped[k]!];
      const options = fill(rng, scene, [[...scene].reverse(), swapped, rng.shuffle(scene)], (o) => sameOrder(o, scene));
      if (!options) continue;
      return { mode: 'pick-map', scene, options, answer: options.findIndex((o) => sameOrder(o, scene)) };
    }
    // L3: four things on a 4 × 4 map, each in its own row and column, so every view has a clear order.
    const ids = rng.shuffle(SCENE_OBJECT_IDS).slice(0, 4);
    const rows = rng.shuffle([0, 1, 2, 3]);
    const map: Placed[] = ids.map((id, i) => ({ id, col: i, row: rows[i]! }));
    const from = rng.pick(SIDES);
    const answer = viewFrom(map, from);
    const others = SIDES.filter((s) => s !== from).map((s) => viewFrom(map, s));
    const options = fill(rng, answer, [...rng.shuffle(others), rng.shuffle(answer)], (o) => sameOrder(o, answer));
    if (!options) continue;
    return { mode: 'pick-view', map, from, options, answer: options.findIndex((o) => sameOrder(o, answer)) };
  }
}
