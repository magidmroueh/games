import { createRng, type Level } from '~/lib/rng';
import { content } from '~/content';

export interface Pad {
  letter: string;
  /** Centre of the pad, in % of the pond's width and height. */
  x: number;
  y: number;
}

export interface PondPuzzle {
  word: string;
  /** Picture id (levels 1 and 2). */
  picture?: string;
  /** Spoken-style clue (level 3). */
  clue?: string;
  pads: Pad[];
}

/** How many extra letters each level adds to the pond. */
export const EXTRAS: Record<Level, number> = { 1: 0, 2: 2, 3: 2 };

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';
/** Pads sit on a 3 × 3 grid of spots, nudged a little so the pond looks natural. */
const COLS = [17, 50, 83];
const ROWS = [14, 44, 74];

export function generate(level: Level, seed: number): PondPuzzle {
  const rng = createRng(seed);
  const { short, medium, long } = content.words.pond;
  let word: string;
  let picture: string | undefined;
  let clue: string | undefined;
  if (level === 3) {
    const w = rng.pick(long);
    word = w.word;
    clue = w.clue;
  } else {
    const w = rng.pick(level === 1 ? short : medium);
    word = w.word;
    picture = w.id;
  }
  // Extra letters are never letters of the word, so every pad with a needed letter is a right hop.
  const extras = rng.shuffle([...ALPHABET].filter((c) => !word.includes(c))).slice(0, EXTRAS[level]);
  const letters = rng.shuffle([...word, ...extras]);
  const spots = rng.shuffle(ROWS.flatMap((y, r) => COLS.map((x) => ({ x: x + (r === 1 ? -3 : 3), y }))));
  const pads = letters.map((letter, i) => ({ letter, x: spots[i]!.x + rng.int(-3, 3), y: spots[i]!.y + rng.int(-2, 2) }));
  return { word, picture, clue, pads };
}

/** True when the pad can be the next hop: unused, and showing the next letter of the word. */
export function canHop(p: PondPuzzle, used: readonly number[], pad: number): boolean {
  if (used.includes(pad) || used.length >= p.word.length) return false;
  return p.pads[pad]!.letter === p.word[used.length];
}

export const spelled = (p: PondPuzzle, used: readonly number[]) => used.map((i) => p.pads[i]!.letter).join('');
export const isSolved = (p: PondPuzzle, used: readonly number[]) => spelled(p, used) === p.word;
