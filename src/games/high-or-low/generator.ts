import { createRng, type Level } from '~/lib/rng';

/** Two octaves of a C major scale, C4 to C6: index 0 is the lowest. */
export const SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24].map((semi) => 261.63 * 2 ** (semi / 12));

/** Wave wiggles across the song window for a note: one more for every scale step up. */
export const wiggles = (note: number) => 3 + note;

export interface Bird {
  id: number;
  /** Index into SCALE. */
  note: number;
  /** Drawing scale: at L1 lower birds are bigger; otherwise 1. */
  size: number;
  /** Index into the bird colours. */
  colour: number;
}

export interface BirdPuzzle {
  /** In the order they sit on the wire. */
  birds: Bird[];
  sizeHint: boolean;
}

export const COLOURS = 6;

/** Bird ids from the lowest note to the highest: the only right staircase. */
export const lowToHigh = (p: BirdPuzzle) => [...p.birds].sort((a, b) => a.note - b.note).map((b) => b.id);

/** Steps hold bird ids (or null); solved when every step holds the right bird. */
export function isSolved(p: BirdPuzzle, steps: readonly (number | null)[]): boolean {
  const want = lowToHigh(p);
  return steps.length === want.length && want.every((id, k) => steps[k] === id);
}

/** Steps whose bird is in the wrong place. */
export function misplaced(p: BirdPuzzle, steps: readonly (number | null)[]): number[] {
  const want = lowToHigh(p);
  return steps.flatMap((id, k) => (id !== null && id !== want[k] ? [k] : []));
}

export function levelNotes(level: Level, rng: ReturnType<typeof createRng>): number[] {
  const top = SCALE.length - 1;
  for (;;) {
    const n = level === 1 ? 3 : level === 2 ? 4 : 5;
    const [lo, hi] = level === 1 ? [4, 5] : level === 2 ? [2, 3] : [1, 2];
    const gaps = Array.from({ length: n - 1 }, () => rng.int(lo, hi));
    const span = gaps.reduce((a, b) => a + b, 0);
    if (span > top || (level === 3 && span > 6)) continue;
    let at = rng.int(0, top - span);
    const notes = [at];
    for (const g of gaps) notes.push((at += g));
    return notes;
  }
}

export function generate(level: Level, seed: number): BirdPuzzle {
  const rng = createRng(seed);
  const notes = levelNotes(level, rng);
  const n = notes.length;
  const colours = rng.shuffle(Array.from({ length: COLOURS }, (_, i) => i));
  // Sizes by rank at L1: the lowest bird is the biggest.
  const sizes = n === 3 ? [1.22, 1, 0.8] : notes.map(() => 1);
  const sorted: Bird[] = notes.map((note, k) => ({ id: k, note, size: level === 1 ? sizes[k]! : 1, colour: colours[k]! }));
  let birds = rng.shuffle(sorted);
  // Never start already in order.
  while (birds.every((b, k) => b.id === k)) birds = rng.shuffle(sorted);
  return { birds, sizeHint: level === 1 };
}
