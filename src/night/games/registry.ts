import type { GameId } from '../core/games';
import type { NightGame } from './types';
import { timeline } from './trivia/Timeline';
import { higherOrLower } from './trivia/HigherOrLower';
import { findTheFib } from './trivia/FindTheFib';
import { pinIt } from './trivia/PinIt';
import { mostLikelyTo } from './cards/MostLikelyTo';
import { wouldYouRather } from './cards/WouldYouRather';
import { quietQuestions } from './cards/QuietQuestions';
import { cityCountryRiver } from './cards/CityCountryRiver';
import { actItOut, backToTheScreen } from './act/TimedDeck';
import { fiveInThirty } from './act/FiveInThirty';
import { justForFun } from './cards/JustForFun';

/** Every Game night game by id. */
export const NIGHT_GAMES: Record<GameId, NightGame> = {
  timeline,
  'higher-or-lower': higherOrLower,
  'find-the-fib': findTheFib,
  'pin-it': pinIt,
  'most-likely-to': mostLikelyTo,
  'would-you-rather': wouldYouRather,
  'quiet-questions': quietQuestions,
  'city-country-river': cityCountryRiver,
  'back-to-the-screen': backToTheScreen,
  'act-it-out': actItOut,
  'five-in-thirty': fiveInThirty,
  'just-for-fun': justForFun,
};
