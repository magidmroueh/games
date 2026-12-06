import type { GameDef } from '../types';
import { meta } from './meta';
import { Game } from './Game';
import { Thumb } from './art';
import { generate } from './generator';

export const forecastDetective: GameDef = { meta, Component: Game, Thumb, generate };
