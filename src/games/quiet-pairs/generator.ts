import { createRng, type Level } from '~/lib/rng';
import { content } from '~/content';
import type { AnimalId, PairThingId } from '~/content/memory.types';

/** What is drawn on the face of one card. */
export type Face =
  | { kind: 'thing'; id: PairThingId }
  | { kind: 'animal'; id: AnimalId; young: boolean }
  | { kind: 'number'; n: number }
  | { kind: 'dots'; n: number };

export interface PairCard {
  face: Face;
  /** Both cards of a pair share this number. */
  pair: number;
}

export interface PairsPuzzle {
  cards: PairCard[];
  cols: number;
  /** L3: the two cards of a pair are related (animal and young, number and dots), not identical. */
  related: boolean;
}

export const CARD_COUNT: Record<Level, number> = { 1: 6, 2: 12, 3: 16 };
export const COLS: Record<Level, number> = { 1: 3, 2: 4, 3: 4 };
/** Dot patterns are drawn for 1 to 9. */
export const MAX_DOTS = 9;

export const faceKey = (f: Face): string =>
  f.kind === 'thing' ? `thing:${f.id}` : f.kind === 'animal' ? `animal:${f.id}:${f.young ? 'young' : 'adult'}` : `${f.kind}:${f.n}`;

/** The thing two faces have in common, if they belong together: the same picture, the same animal, or the same amount. */
export function relation(a: Face, b: Face): string | null {
  if (a.kind === 'thing' && b.kind === 'thing') return a.id === b.id ? `thing:${a.id}` : null;
  if (a.kind === 'animal' && b.kind === 'animal') return a.id === b.id ? `animal:${a.id}` : null;
  const num = (f: Face) => (f.kind === 'number' || f.kind === 'dots' ? f.n : null);
  const na = num(a), nb = num(b);
  return na !== null && na === nb ? `n:${na}` : null;
}

export const isPair = (p: PairsPuzzle, i: number, j: number) => i !== j && p.cards[i]!.pair === p.cards[j]!.pair;

export function generate(level: Level, seed: number): PairsPuzzle {
  const rng = createRng(seed);
  const pairs = CARD_COUNT[level] / 2;
  const cards: PairCard[] = [];
  if (level < 3) {
    const things = rng.shuffle(content.memory.pairThings.map((t) => t.id)).slice(0, pairs);
    things.forEach((id, pair) => cards.push({ face: { kind: 'thing', id }, pair }, { face: { kind: 'thing', id }, pair }));
  } else {
    const animalCount = rng.int(3, 5);
    const animals = rng.shuffle(content.memory.animals.map((a) => a.id)).slice(0, animalCount);
    const numbers = rng.shuffle(Array.from({ length: MAX_DOTS }, (_, i) => i + 1)).slice(0, pairs - animalCount);
    animals.forEach((id, pair) =>
      cards.push({ face: { kind: 'animal', id, young: false }, pair }, { face: { kind: 'animal', id, young: true }, pair }),
    );
    numbers.forEach((n, k) => {
      const pair = animalCount + k;
      cards.push({ face: { kind: 'number', n }, pair }, { face: { kind: 'dots', n }, pair });
    });
  }
  return { cards: rng.shuffle(cards), cols: COLS[level], related: level === 3 };
}

/** Dot centres for a number from 1 to 9, on a 3×3 grid of positions 0..2 (dice-like up to 6). */
export function dotPattern(n: number): [number, number][] {
  const P: Record<number, [number, number][]> = {
    1: [[1, 1]],
    2: [[0, 0], [2, 2]],
    3: [[0, 0], [1, 1], [2, 2]],
    4: [[0, 0], [2, 0], [0, 2], [2, 2]],
    5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
    6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
    7: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [2, 2]],
    8: [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
    9: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
  };
  return P[n] ?? [];
}
