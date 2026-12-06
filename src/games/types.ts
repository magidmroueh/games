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

const MAX_REROLLS = 20;
const sessionCache = new Map<string, number[]>();

/**
 * The seed for puzzle `index` of a session, chosen so the puzzle is not identical to an earlier
 * one in the same session (re-rolling up to 20 times). Pure and deterministic, so saved progress
 * and resume keep working. Games without a generator use the plain seed.
 */
export function sessionSeed(game: Pick<GameDef, 'meta' | 'generate'>, level: Level, session: number, index: number): number {
  const gen = game.generate;
  if (!gen) return puzzleSeed(game.meta.id, session, index);
  const key = `${game.meta.id}|${level}|${session}`;
  const seeds = sessionCache.get(key) ?? [];
  const seen = new Set(seeds.map((sd) => JSON.stringify(gen(level, sd))));
  for (let i = seeds.length; i <= index; i++) {
    let chosen = puzzleSeed(game.meta.id, session, i);
    for (let a = 0; a <= MAX_REROLLS; a++) {
      const sd = puzzleSeed(game.meta.id, session, i, a);
      const k = JSON.stringify(gen(level, sd));
      if (!seen.has(k)) {
        chosen = sd;
        seen.add(k);
        break;
      }
    }
    seeds.push(chosen);
  }
  sessionCache.set(key, seeds);
  return seeds[index]!;
}

export const tintStyle = (tint: readonly [string, string]) => ({
  background: `linear-gradient(160deg, ${tint[0]} 0%, ${tint[1]} 100%)`,
});
