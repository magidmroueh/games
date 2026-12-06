import type { ComponentType } from 'react';
import type { Level } from '~/lib/rng';

export type Category =
  | 'math' | 'logic' | 'science' | 'teasers' | 'create'
  | 'words' | 'geography' | 'memory' | 'feelings' | 'music' | 'art' | 'everyday' | 'nature' | 'space' | 'building';
/** Home screen order. */
export const CATEGORIES: readonly Category[] = [
  'math', 'logic', 'science', 'teasers', 'create',
  'words', 'geography', 'memory', 'feelings', 'music', 'art', 'everyday', 'nature', 'space', 'building',
];

export interface GameProps {
  level: Level;
  /** Deterministic seed for this puzzle. */
  seed: number;
  /** Call once when the puzzle is solved. The game plays its own ~600ms glow first. */
  onSolved: () => void;
}

export interface GameMeta {
  id: string;
  category: Category;
  /** Two pastel stops for the 160deg play-area gradient (CSS colour values, theme-aware vars). */
  tint: readonly [string, string];
  /** Free play has no puzzles and no "All done" card. */
  freePlay?: boolean;
  /** Puzzles per session (default 5). Longer puzzles use fewer. */
  puzzles?: number;
  /** Keep the same session and puzzle when the child leaves and comes back. */
  resume?: boolean;
  /** Less padding around the play area, for big boards. */
  roomy?: boolean;
}

export interface GameDef {
  meta: GameMeta;
  Component: ComponentType<GameProps>;
  Thumb: ComponentType;
  /** The game's pure puzzle generator, so the shell can keep a session free of repeats. */
  generate?: (level: Level, seed: number) => unknown;
}

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function puzzleSeed(gameId: string, session: number, index: number, attempt = 0): number {
  const base = (hashString(gameId) ^ Math.imul(session + 1, 7919) ^ Math.imul(index + 1, 104729)) >>> 0;
  return attempt === 0 ? base : (base ^ Math.imul(attempt, 0x27d4eb2d) ^ (attempt << 7)) >>> 0;
}

const MAX_REROLLS = 30;
const sessionCache = new Map<string, number[]>();
const lengthCache = new Map<string, number>();

/** A puzzle's identity as a child sees it: the same question with its options in another order is the same puzzle. */
export function puzzleKey(p: unknown): string {
  const norm = (v: unknown): unknown =>
    Array.isArray(v)
      ? v.map((x) => JSON.stringify(norm(x))).sort()
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([x], [y]) => (x < y ? -1 : 1)).map(([k, x]) => [k, norm(x)]))
        : v;
  return JSON.stringify(norm(p));
}

/**
 * How many puzzles a session has: the game's usual count, but never more than the number of
 * genuinely different puzzles this level can make (some levels only have one or two).
 */
export function sessionLength(game: Pick<GameDef, 'meta' | 'generate'>, level: Level): number {
  const want = game.meta.puzzles ?? 5;
  const gen = game.generate;
  if (!gen) return want;
  const key = `${game.meta.id}|${level}`;
  const hit = lengthCache.get(key);
  if (hit) return hit;
  const seen = new Set<string>();
  // Probe a few seeds; stop as soon as there are enough different puzzles.
  for (let k = 0; k < 24 && seen.size < want; k++) seen.add(puzzleKey(gen(level, puzzleSeed(game.meta.id, 1000 + k, k))));
  const n = Math.max(1, Math.min(want, seen.size));
  lengthCache.set(key, n);
  return n;
}

/**
 * The seed for puzzle `index` of a session, chosen so the puzzle is not the same (in any order)
 * as an earlier one in the session, re-rolling up to 30 times. Pure and deterministic, so saved
 * progress and resume keep working. Games without a generator use the plain seed.
 */
export function sessionSeed(game: Pick<GameDef, 'meta' | 'generate'>, level: Level, session: number, index: number): number {
  const gen = game.generate;
  if (!gen) return puzzleSeed(game.meta.id, session, index);
  const key = `${game.meta.id}|${level}|${session}`;
  const seeds = sessionCache.get(key) ?? [];
  const seen = new Set(seeds.map((sd) => puzzleKey(gen(level, sd))));
  const seenExact = new Set(seeds.map((sd) => JSON.stringify(gen(level, sd))));
  for (let i = seeds.length; i <= index; i++) {
    let chosen: number | null = null;
    let fallback: number | null = null;
    for (let a = 0; a <= MAX_REROLLS && chosen === null; a++) {
      const sd = puzzleSeed(game.meta.id, session, i, a);
      const p = gen(level, sd);
      if (!seen.has(puzzleKey(p))) chosen = sd;
      // If every candidate repeats in some order (order can matter, e.g. a rhythm), at least avoid an exact repeat.
      else if (fallback === null && !seenExact.has(JSON.stringify(p))) fallback = sd;
    }
    const sd = chosen ?? fallback ?? puzzleSeed(game.meta.id, session, i);
    const p = gen(level, sd);
    seen.add(puzzleKey(p));
    seenExact.add(JSON.stringify(p));
    seeds.push(sd);
  }
  sessionCache.set(key, seeds);
  return seeds[index]!;
}

export const tintStyle = (tint: readonly [string, string]) => ({
  background: `linear-gradient(160deg, ${tint[0]} 0%, ${tint[1]} 100%)`,
});
