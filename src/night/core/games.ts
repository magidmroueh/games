/** The twelve Game night games, in lobby order. */
export const GAME_IDS = [
  'timeline',
  'higher-or-lower',
  'find-the-fib',
  'pin-it',
  'most-likely-to',
  'would-you-rather',
  'quiet-questions',
  'city-country-river',
  'back-to-the-screen',
  'act-it-out',
  'five-in-thirty',
  'just-for-fun',
] as const;
export type GameId = (typeof GAME_IDS)[number];
export type GameGroup = 'trivia' | 'cards' | 'act';
export type SetupField = 'rounds' | 'topic' | 'difficulty' | 'seconds';

export interface GameInfo {
  id: GameId;
  group: GameGroup;
  /** Setup panel rows; empty means the game starts straight from its card. */
  setup: SetupField[];
  /** Scores points (hidden in "no teams" mode anyway). */
  scored: boolean;
}

export const GAMES: Record<GameId, GameInfo> = {
  timeline: { id: 'timeline', group: 'trivia', setup: ['topic', 'difficulty'], scored: true },
  'higher-or-lower': { id: 'higher-or-lower', group: 'trivia', setup: ['rounds', 'topic', 'difficulty'], scored: true },
  'find-the-fib': { id: 'find-the-fib', group: 'trivia', setup: ['rounds', 'topic', 'difficulty'], scored: true },
  'pin-it': { id: 'pin-it', group: 'trivia', setup: ['rounds', 'topic', 'difficulty'], scored: true },
  'most-likely-to': { id: 'most-likely-to', group: 'cards', setup: [], scored: false },
  'would-you-rather': { id: 'would-you-rather', group: 'cards', setup: [], scored: false },
  'quiet-questions': { id: 'quiet-questions', group: 'cards', setup: [], scored: false },
  'city-country-river': { id: 'city-country-river', group: 'cards', setup: ['rounds', 'seconds'], scored: true },
  'back-to-the-screen': { id: 'back-to-the-screen', group: 'act', setup: ['rounds', 'difficulty'], scored: true },
  'act-it-out': { id: 'act-it-out', group: 'act', setup: ['rounds', 'difficulty'], scored: true },
  'five-in-thirty': { id: 'five-in-thirty', group: 'act', setup: ['rounds'], scored: true },
  'just-for-fun': { id: 'just-for-fun', group: 'act', setup: [], scored: false },
};

export const GROUPS: { id: GameGroup; games: GameId[] }[] = [
  { id: 'trivia', games: ['timeline', 'higher-or-lower', 'find-the-fib', 'pin-it'] },
  { id: 'cards', games: ['most-likely-to', 'would-you-rather', 'quiet-questions', 'city-country-river'] },
  { id: 'act', games: ['back-to-the-screen', 'act-it-out', 'five-in-thirty', 'just-for-fun'] },
];
