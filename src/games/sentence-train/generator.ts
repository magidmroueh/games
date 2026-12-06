import { createRng, type Level } from '~/lib/rng';
import { content } from '~/content';

export interface Car {
  id: number;
  word: string;
}

export interface TrainPuzzle {
  /** Every accepted order, as the words shown on the carriages. */
  orders: string[][];
  /** The same orders written in full (capital letter and full stop), for showing once solved. */
  texts: string[];
  /** Carriages waiting in the yard, jumbled. */
  cars: Car[];
  /** Level 2 keeps the capital letter and full stop on the carriages as clues. */
  clues: boolean;
  /** Level 1: a picture id showing what the sentence is about. */
  picture?: string;
}

/**
 * The words on the carriages. With clues they are exactly as written; without, the first word loses its
 * capital (except "I") and the last its full stop, so the shape of a word never gives away its place.
 */
export function carriageWords(sentence: string, clues: boolean): string[] {
  const words = sentence.split(' ');
  if (clues) return words;
  return words.map((w, i) => {
    let x = i === words.length - 1 ? w.replace(/\.$/, '') : w;
    if (i === 0 && x !== 'I') x = x[0]!.toLowerCase() + x.slice(1);
    return x;
  });
}

export function generate(level: Level, seed: number): TrainPuzzle {
  const rng = createRng(seed);
  const { short, medium, long } = content.words.sentences;
  const s = rng.pick(level === 1 ? short : level === 2 ? medium : long);
  const clues = level === 2;
  const orders = s.orders.map((o) => carriageWords(o, clues));
  const key = (ws: string[]) => ws.join(' ');
  const accepted = new Set(orders.map(key));
  let words = orders[0]!;
  // Jumble until the yard is not already a sentence.
  do words = rng.shuffle(orders[0]!);
  while (accepted.has(key(words)));
  return { orders, texts: s.orders, cars: words.map((word, id) => ({ id, word })), clues, picture: level === 1 ? s.picture : undefined };
}

/** A word may go in a slot if some accepted order has it there and agrees with every carriage already placed. */
export function canPlace(p: TrainPuzzle, placed: readonly (string | null)[], slot: number, word: string): boolean {
  if (placed[slot] !== null) return false;
  return p.orders.some((o) => o[slot] === word && placed.every((w, i) => w === null || o[i] === w));
}

/** The index of the accepted order the train spells, or -1. */
export const solvedOrder = (p: TrainPuzzle, placed: readonly (string | null)[]) =>
  p.orders.findIndex((o) => o.every((w, i) => placed[i] === w));
