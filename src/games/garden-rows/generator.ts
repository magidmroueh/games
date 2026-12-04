import { createRng, withAnswer, type Level, type Rng } from '~/lib/rng';

export interface GardenPuzzle {
  kind: 'count' | 'build' | 'split';
  rows: number;
  cols: number;
  /** For build: how many empty rows are offered. */
  beds: number;
  /** For split: the fence sits after this many columns. */
  split: number;
  answer: number;
  choices: number[];
}

function choicesFor(rng: Rng, answer: number, rows: number, cols: number): number[] {
  const candidates = rng.shuffle([answer + cols, answer - cols, answer + rows, answer - rows, answer + 1, answer - 1, answer + 2]);
  return withAnswer(rng, answer, candidates.filter((c) => c > 0));
}

export function generate(level: Level, seed: number): GardenPuzzle {
  const rng = createRng(seed);
  let kind: GardenPuzzle['kind'];
  let rows: number;
  let cols: number;
  let beds = 0;
  let split = 0;
  if (level === 1) {
    kind = 'count';
    rows = rng.int(1, 3);
    cols = rng.int(2, rows === 3 ? 4 : 5);
  } else if (level === 2) {
    kind = 'build';
    cols = rng.pick([2, 5, 10]);
    rows = rng.int(2, 5);
    beds = 5;
  } else {
    kind = 'split';
    rows = rng.int(2, 9);
    cols = rng.int(7, 10);
    split = 5;
  }
  const answer = rows * cols;
  const choices = choicesFor(rng, answer, rows, cols);
  return { kind, rows, cols, beds, split, answer, choices };
}
