import type { GameDef } from './types';
import { starPaths } from './star-paths';
import { rainJars } from './rain-jars';

/** Order matters: it is the order on the home screen within each category. */
export const GAMES: GameDef[] = [
  starPaths,
  rainJars,
];

export function getGame(id: string): GameDef | undefined {
  return GAMES.find((g) => g.meta.id === id);
}
