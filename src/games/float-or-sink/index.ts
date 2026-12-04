import type { GameDef } from '../types';
import { meta } from './meta';
import { Game } from './Game';
import { Thumb } from './art';

export const floatOrSink: GameDef = { meta, Component: Game, Thumb };
