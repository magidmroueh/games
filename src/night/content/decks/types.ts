/** Built-in Game night content, written by hand (not from the trivia CSV). */
export interface MovieRiddle {
  id: string;
  /** The odd description, one or two sentences. */
  clue: string;
  title: string;
  /** Release year, shown with the title. */
  year: number;
}
