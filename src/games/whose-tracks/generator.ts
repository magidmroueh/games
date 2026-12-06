import { createRng, type Level } from '~/lib/rng';
import { content } from '~/content';
import type { TrackAnimalId, TreeId } from '~/content/nature.types';

const { tracks, trees } = content.nature;

export const animalOf = (id: TrackAnimalId) => tracks.animals.find((a) => a.id === id)!;
export const treeOf = (id: TreeId) => trees.find((t) => t.id === id)!;

/** Where one print of a trail sits, in a 300 × 190 box. `turn` is the print's angle in degrees (0 = walking up). */
export interface PrintSpot {
  x: number;
  y: number;
  turn: number;
  /** Right foot (drawn mirrored). */
  right: boolean;
}

export type TracksPuzzle =
  | { kind: 'tracks'; answer: TrackAnimalId; choices: TrackAnimalId[]; trail: PrintSpot[] }
  | { kind: 'tree'; answer: TreeId; clue: 'leaf' | 'seed'; choices: TreeId[] };

export const TRAIL_W = 300;
export const TRAIL_H = 190;

/**
 * A walking trail from bottom to top, slightly slanted. How far the feet sit from the
 * middle line follows the animal: a fox walks almost on one line, a duck waddles.
 */
export function trail(animal: TrackAnimalId, seed: number): PrintSpot[] {
  const rng = createRng(seed);
  const spread = { duck: 22, cat: 9, deer: 14, dog: 18, fox: 4 }[animal];
  const toeIn = animal === 'duck' ? 14 : 0;
  const count = 4;
  const slant = rng.int(-30, 30);
  const firstRight = rng.chance(0.5);
  const step = (TRAIL_H - 56) / (count - 1);
  return Array.from({ length: count }, (_, i) => {
    const right = (i % 2 === 0) === firstRight;
    const along = 28 + i * step;
    return {
      x: TRAIL_W / 2 + slant * (0.5 - along / TRAIL_H) * 2 + (right ? spread : -spread),
      y: TRAIL_H - along,
      turn: Math.round(slant * -0.55) + (right ? -toeIn : toeIn),
      right,
    };
  });
}

export function generate(level: Level, seed: number): TracksPuzzle {
  const rng = createRng(seed);
  if (level === 3) {
    const answer = rng.pick(trees).id;
    const others = rng.shuffle(trees.filter((t) => t.id !== answer)).slice(0, 2).map((t) => t.id);
    return { kind: 'tree', answer, clue: rng.chance(0.5) ? 'leaf' : 'seed', choices: rng.shuffle([answer, ...others]) };
  }
  const set = level === 1 ? tracks.easy : tracks.alike;
  const answer = rng.pick(set);
  return { kind: 'tracks', answer, choices: rng.shuffle(set), trail: trail(answer, seed) };
}

export const isRight = (p: TracksPuzzle, choice: string) => choice === p.answer;
