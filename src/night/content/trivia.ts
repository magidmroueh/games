import data from './trivia.json';
import type { Trivia } from './trivia.types';

export * from './trivia.types';
/** Checked rows only. Empty lists when the CSV has not been added yet. */
export const trivia = data as unknown as Trivia;
