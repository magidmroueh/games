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
}

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function puzzleSeed(gameId: string, session: number, index: number): number {
  return (hashString(gameId) ^ Math.imul(session + 1, 7919) ^ Math.imul(index + 1, 104729)) >>> 0;
}

export const tintStyle = (tint: readonly [string, string]) => ({
  background: `linear-gradient(160deg, ${tint[0]} 0%, ${tint[1]} 100%)`,
});
