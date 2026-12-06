/** Game night decks: typed, hand-written content for the non-trivia games. English only for now. */
export type DeckDifficulty = 'easy' | 'medium' | 'hard';

/** five-in-thirty: name five things in 30 seconds. */
export interface FiveCategory {
  id: string;
  /** Shown on screen, e.g. "Things in a toolbox". */
  category: string;
  /** At least 12 plausible answers; a few are shown after the round. */
  examples: string[];
}

/** back-to-the-screen: describe the word without saying any banned word. */
export interface DescribeCard {
  id: string;
  word: string;
  banned: [string, string, string, string];
  difficulty: DeckDifficulty;
}

export type ActKind = 'activity' | 'animal' | 'job' | 'object';

/** act-it-out: mime it, no sounds. */
export interface ActCard {
  id: string;
  thing: string;
  kind: ActKind;
  difficulty: DeckDifficulty;
}

/** most-likely-to: the screen shows "Who is most likely to …" + text. */
export interface LikelyPrompt {
  id: string;
  /** Lower-case continuation, no trailing punctuation, e.g. "miss a flight". */
  text: string;
}

/** would-you-rather: two balanced options, lower-case start, no trailing punctuation. */
export interface RatherPair {
  id: string;
  a: string;
  b: string;
}

export type QuietDepth = 'light' | 'warm' | 'deep';

/** quiet-questions: one conversation card. A full question with a question mark. */
export interface QuietCard {
  id: string;
  text: string;
  depth: QuietDepth;
}

/** city-country-river: five category names for one round. */
export interface CategorySet {
  id: string;
  categories: [string, string, string, string, string];
}

/** just-for-fun: a weird, literal description of a well-known film; the title is revealed after. */
export interface MovieRiddle {
  id: string;
  /** The odd description, one or two sentences. */
  clue: string;
  title: string;
  /** Release year, shown with the title. */
  year: number;
}

/** just-for-fun: one surprising, true fact. */
export interface FunFact {
  id: string;
  fact: string;
}
