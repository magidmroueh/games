import type { ComponentType } from 'react';
import type { Rng } from '~/lib/rng';
import type { GameId } from '../core/games';
import type { NightState } from '../core/state';

export interface NightGame {
  id: GameId;
  /** False when there is nothing to play yet (e.g. no trivia questions loaded). */
  available: () => boolean;
  /** Builds a fresh game from the current setup (picks unused questions). */
  start: (s: NightState, rng: Rng) => NightState;
  Screen: ComponentType;
}
