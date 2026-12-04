import { createRng, withAnswer, type Level } from '~/lib/rng';

/** boxes × x + extra = right. */
export interface ScalePuzzle {
  boxes: number;
  extra: number;
  right: number;
  x: number;
  choices: number[];
}

export function generate(level: Level, seed: number): ScalePuzzle {
  const rng = createRng(seed);
  let boxes = 1;
  let extra = 0;
  let x: number;
  if (level === 1) {
    x = rng.int(1, 9);
  } else if (level === 2) {
    x = rng.int(1, 9);
    extra = rng.int(1, 9);
    if (x + extra > 15) extra = 15 - x;
  } else {
    boxes = rng.pick([2, 2, 3]);
    x = rng.int(1, boxes === 3 ? 5 : 7);
    extra = rng.chance(0.6) ? rng.int(1, 5) : 0;
  }
  const right = boxes * x + extra;
  const naive = boxes > 1 ? right - extra : right; // forgetting to share between boxes
  const distractors = rng.shuffle([x + 1, x - 1, naive, right, x + 2, x - 2]).filter((v) => v > 0 && v <= 20);
  return { boxes, extra, right, x, choices: withAnswer(rng, x, distractors) };
}

export const balances = (p: ScalePuzzle, guess: number) => p.boxes * guess + p.extra === p.right;
