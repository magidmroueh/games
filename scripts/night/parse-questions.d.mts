import type { CompareQuestion, NumberQuestion, PlaceQuestion, TrueFalseQuestion, YearQuestion } from '../../src/night/content/trivia.types';
export const TOPICS: Record<string, string>;
export const TYPES: Record<string, string>;
export function parseCsv(text: string): { line: number; cells: string[] }[];
export function questionId(topic: string, type: string, question: string): string;
export function normalise(s: string): string;
export function parseCompareQuestion(q: string): { prompt: string; options: [string, string] } | null;
export function matchCompareAnswer(answer: string, options: [string, string] | string[]): number;
export interface ParseResult {
  year: YearQuestion[];
  compare: CompareQuestion[];
  truefalse: TrueFalseQuestion[];
  place: PlaceQuestion[];
  number: NumberQuestion[];
  errors: { line: number; reason: string; question?: string }[];
  skipped: { unchecked: number; excluded: { id: string; line: number; question: string }[] };
  usedOverrides: { id: string; line: number; question: string; answer: string; correct: string }[];
}
export function parseQuestions(text: string, opts?: { overrides?: Record<string, 0 | 1>; exclude?: Iterable<string> }): ParseResult;
