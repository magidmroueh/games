import type { GameDef } from './types';
import { starPaths } from './star-paths';
import { rainJars } from './rain-jars';
import { scarfPatterns } from './scarf-patterns';
import { thermometerHop } from './thermometer-hop';
import { gardenRows } from './garden-rows';
import { moonSlices } from './moon-slices';

/** Order matters: it is the order on the home screen within each category. */
export const GAMES: GameDef[] = [
  starPaths,
  rainJars,
  scarfPatterns,
  thermometerHop,
  gardenRows,
  moonSlices,
];

export function getGame(id: string): GameDef | undefined {
  return GAMES.find((g) => g.meta.id === id);
}
