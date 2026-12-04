import { createRng, withAnswer, type Level } from '~/lib/rng';

export type Item = 'box' | 'pumpkin' | 'kitten' | 'snowman';
export const ITEMS: Item[] = ['box', 'pumpkin', 'kitten', 'snowman'];

export interface Side {
  /** How many mystery items sit on this side. */
  items: number;
  /** Plain blocks, each weighs 1. */
  blocks: number;
}

export interface ScalePuzzle {
  item: Item;
  left: Side;
  right: Side;
  /** The weight of one mystery item. */
  x: number;
  choices: number[];
}

export const weight = (s: Side, guess: number) => s.items * guess + s.blocks;
/** Positive: left is heavier. */
export const tilt = (p: ScalePuzzle, guess: number) => weight(p.left, guess) - weight(p.right, guess);
export const balances = (p: ScalePuzzle, guess: number) => tilt(p, guess) === 0;

export function generate(level: Level, seed: number): ScalePuzzle {
  const rng = createRng(seed);
  const item = rng.pick(ITEMS);
  let mystery: Side;
  let other: Side;
  let x: number;

  if (level === 1) {
    x = rng.int(1, 9);
    mystery = { items: 1, blocks: 0 };
    other = { items: 0, blocks: x };
  } else if (level === 2) {
    x = rng.int(1, 9);
    const a = rng.int(1, 9);
    mystery = { items: 1, blocks: a };
    other = { items: 0, blocks: x + a };
  } else {
    // Two or three of the same item, sometimes with a few blocks.
    const k = rng.pick([2, 2, 3]);
    x = rng.int(1, k === 3 ? 5 : 7);
    const a = rng.chance(0.5) ? rng.int(1, 4) : 0;
    mystery = { items: k, blocks: a };
    other = { items: 0, blocks: k * x + a };
  }

  const flip = rng.chance(0.5);
  const left = flip ? other : mystery;
  const right = flip ? mystery : other;
  const total = Math.max(weight(left, x), weight(right, x));
  const naive = total - Math.min(left.blocks, right.blocks);
  const distractors = rng.shuffle([x + 1, x - 1, x + 2, x - 2, naive]).filter((v) => v > 0 && v <= 20);
  return { item, left, right, x, choices: withAnswer(rng, x, distractors) };
}
