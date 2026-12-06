/** Game night trivia, generated from content/night/questions.csv by scripts/night/build-questions.mjs. */
export const TOPIC_IDS = ['general', 'geography', 'science', 'history', 'food', 'film', 'music', 'sports', 'tech', 'art', 'words'] as const;
export type TopicId = (typeof TOPIC_IDS)[number];
export type TriviaDifficulty = 'easy' | 'medium' | 'hard';

interface Base {
  /** Stable: a hash of topic, type and question. */
  id: string;
  topic: TopicId;
  difficulty: TriviaDifficulty;
  /** Kept for checking; never shown on the TV. */
  source: string;
}
export interface YearQuestion extends Base {
  event: string;
  year: number;
  approximate: boolean;
}
export interface CompareQuestion extends Base {
  prompt: string;
  options: [string, string];
  correct: 0 | 1;
  detail: string;
}
export interface TrueFalseQuestion extends Base {
  statement: string;
  answer: boolean;
  detail: string;
}
export interface PlaceQuestion extends Base {
  question: string;
  answer: string;
  lat: number;
  lon: number;
}
/** Kept in its own file, numbers.json; the trivia screen shows them like the other types. */
export interface NumberQuestion extends Base {
  question: string;
  answer: number;
  unit: string;
}
export interface Trivia {
  year: YearQuestion[];
  compare: CompareQuestion[];
  truefalse: TrueFalseQuestion[];
  place: PlaceQuestion[];
}
