import type { GameId } from '../core/games';
import type { NightGame } from './types';
import { comingSoon } from './placeholder';
import { timeline } from './trivia/Timeline';
import { higherOrLower } from './trivia/HigherOrLower';
import { findTheFib } from './trivia/FindTheFib';
import { pinIt } from './trivia/PinIt';

/** Every Game night game by id. */
export const NIGHT_GAMES: Record<GameId, NightGame> = {
  timeline: timeline,
  'higher-or-lower': higherOrLower,
  'find-the-fib': findTheFib,
  'pin-it': pinIt,
  'most-likely-to': comingSoon('most-likely-to'),
  'would-you-rather': comingSoon('would-you-rather'),
  'quiet-questions': comingSoon('quiet-questions'),
  'city-country-river': comingSoon('city-country-river'),
  'back-to-the-screen': comingSoon('back-to-the-screen'),
  'act-it-out': comingSoon('act-it-out'),
  'five-in-thirty': comingSoon('five-in-thirty'),
  'just-for-fun': comingSoon('just-for-fun'),
};
