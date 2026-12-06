import { createRng, type Level } from '~/lib/rng';
import { content } from '~/content';
import type { World, WorldId } from '~/content/space.types';

const { planets, moon } = content.space;

export function world(id: WorldId): World {
  if (id === 'moon') return { name: moon.name, inSentence: moon.inSentence, gravity: moon.gravity, solidGround: moon.solidGround };
  const p = planets[id];
  return { name: p.name, inSentence: p.name, gravity: p.gravity, solidGround: p.solidGround };
}

/**
 * With the same take-off speed v, a jump rises h = v² / 2g: the height is proportional to 1/g.
 * Heights are in px, scaled so that the jump on Earth is `earthPx` high.
 */
export const jumpHeight = (id: WorldId, earthPx: number) => (earthPx * world('earth').gravity) / world(id).gravity;
/** The time in the air, 2v / g, is proportional to 1/g as well. */
export const airTime = (id: WorldId, earthMs: number) => (earthMs * world('earth').gravity) / world(id).gravity;
/** How many times higher a jump on `a` is than the same jump on `b`. */
export const timesHigher = (a: WorldId, b: WorldId) => world(b).gravity / world(a).gravity;
/** A friendly round number: whole numbers from 5 up, one decimal below. */
export const roundRatio = (r: number) => (r >= 5 ? Math.round(r) : Math.round(r * 10) / 10);

/** Choices offered for "about how many times higher?". */
export const RATIO_CHOICES = [1.5, 2.6, 4, 6, 10, 15] as const;

export type GravityPuzzle =
  | { kind: 'compare'; reference: WorldId; world: WorldId; answer: 'higher' | 'lower' }
  | { kind: 'order'; worlds: WorldId[]; answer: WorldId[] }
  | { kind: 'times'; reference: WorldId; world: WorldId; answer: number; choices: number[] };

export const ORDER_WORLDS: readonly WorldId[] = ['moon', 'mars', 'earth', 'jupiter'];
/** Highest jump first. */
export const byHeight = (ids: readonly WorldId[]) => [...ids].sort((a, b) => jumpHeight(b, 1) - jumpHeight(a, 1));

export function generate(level: Level, seed: number): GravityPuzzle {
  const rng = createRng(seed);
  if (level === 1) {
    const reference: WorldId = rng.chance(0.5) ? 'earth' : 'moon';
    const other: WorldId = reference === 'earth' ? 'moon' : 'earth';
    return { kind: 'compare', reference, world: other, answer: jumpHeight(other, 1) > jumpHeight(reference, 1) ? 'higher' : 'lower' };
  }
  if (level === 2) {
    let worlds = rng.shuffle(ORDER_WORLDS);
    const answer = byHeight(ORDER_WORLDS);
    while (worlds.every((w, i) => w === answer[i])) worlds = rng.shuffle(ORDER_WORLDS);
    return { kind: 'order', worlds, answer };
  }
  const w: WorldId = rng.chance(0.5) ? 'moon' : 'mars';
  const answer = roundRatio(timesHigher(w, 'earth'));
  // Wrong choices are clearly different: at least 1.6 times bigger or smaller than the answer.
  const far = RATIO_CHOICES.filter((c) => Math.max(c, answer) / Math.min(c, answer) >= 1.6);
  const choices = [answer, ...rng.shuffle(far).slice(0, 2)].sort((a, b) => a - b);
  return { kind: 'times', reference: 'earth', world: w, answer, choices };
}
