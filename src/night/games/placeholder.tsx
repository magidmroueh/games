import type { GameId } from '../core/games';
import type { NightGame } from './types';

/** A game that has nothing to play yet. Its lobby card says "Questions coming soon". */
export function comingSoon(id: GameId): NightGame {
  return { id, available: () => false, start: (s) => s, Screen: () => null };
}
