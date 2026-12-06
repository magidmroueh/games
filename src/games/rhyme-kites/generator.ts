import { createRng, type Level, type Rng } from '~/lib/rng';
import { content } from '~/content';

type RhymeGroup = (typeof content.words.rhymes.sameSpelling)[number];

export interface Kite {
  word: string;
  /** The rhyme sound of the word's group. */
  sound: string;
  /** Pair number; null for the kite with no partner. */
  pair: number | null;
  /** Centre of the kite: x in % of the sky's width, y in px from the top. */
  x: number;
  y: number;
  /** Decorative colour index (not linked to the pairs). */
  colour: number;
}

export interface KitePuzzle {
  kites: Kite[];
  /** Level 1: each kite shows a picture of its word (picture id = the word). */
  pictures: boolean;
  pairs: number;
  /** Height of the sky in px. */
  height: number;
}

export const PAIRS: Record<Level, number> = { 1: 3, 2: 4, 3: 4 };
export const SPARE: Record<Level, number> = { 1: 0, 2: 1, 3: 0 };
export const ROW_H = 112;
/** Level 1 kites are bigger, to hold a picture. */
export const rowH = (level: Level) => (level === 1 ? 128 : ROW_H);
const TOP: Record<Level, number> = { 1: 52, 2: 46, 3: 46 };
export const COLOURS = 6;

const ending = (w: string) => w.slice(-2);
/** Level 1 kites show pictures, so they use only the words that have one. */
const pictured = (g: RhymeGroup) => g.pictures ?? [];

/** Two words from the group; at level 3 they must be spelled differently at the end (blue, shoe). */
function pickPair(rng: Rng, g: RhymeGroup, level: Level): [string, string] {
  const pool = level === 1 ? pictured(g) : g.words;
  for (;;) {
    const [a, b] = rng.shuffle(pool);
    if (level !== 3 || ending(a!) !== ending(b!)) return [a!, b!];
  }
}

export function generate(level: Level, seed: number): KitePuzzle {
  const rng = createRng(seed);
  const { sameSpelling, mixedSpelling } = content.words.rhymes;
  const groups = level === 3 ? mixedSpelling : level === 1 ? sameSpelling.filter((g) => pictured(g).length >= 2) : sameSpelling;
  // Every pair, and the spare kite, comes from a different rhyme group, so no kite rhymes across pairs.
  const chosen = rng.shuffle(groups).slice(0, PAIRS[level] + SPARE[level]);
  const words: Omit<Kite, 'x' | 'y' | 'colour'>[] = [];
  chosen.forEach((g, i) => {
    if (i < PAIRS[level]) for (const w of pickPair(rng, g, level)) words.push({ word: w, sound: g.sound, pair: i });
    else words.push({ word: rng.pick(g.words), sound: g.sound, pair: null });
  });
  const order = rng.shuffle(words);
  const rows = Math.ceil(order.length / 3);
  const colourStart = rng.int(0, COLOURS - 1);
  const kites = order.map((k, i) => {
    const row = Math.floor(i / 3);
    const inRow = Math.min(3, order.length - row * 3);
    const col = i % 3;
    const x = inRow === 3 ? [17, 50, 83][col]! : inRow === 2 ? [33, 67][col]! : 50;
    return { ...k, x: x + rng.int(-2, 2), y: TOP[level] + row * rowH(level) + rng.int(-6, 6), colour: (colourStart + i) % COLOURS };
  });
  return { kites, pictures: level === 1, pairs: PAIRS[level], height: rows * rowH(level) + 8 };
}

export const canTie = (p: KitePuzzle, a: number, b: number) =>
  a !== b && p.kites[a]!.pair !== null && p.kites[a]!.pair === p.kites[b]!.pair;

/** Solved when every pair is tied (tied holds pair numbers). */
export const isSolved = (p: KitePuzzle, tied: readonly number[]) => new Set(tied).size === p.pairs;
