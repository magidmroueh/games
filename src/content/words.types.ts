/** Content for the Words games. All language-dependent text lives in the data, not in game code. */

/** A word shown with a picture. `id` keys the picture in the game's art. */
export interface PictureWord {
  id: string;
  word: string;
}

/** A longer word with a short spoken-style clue instead of a picture. */
export interface ClueWord {
  word: string;
  clue: string;
}

export interface WordsContent {
  /** Letter pond: hop the lily pads to spell a word. */
  pond: {
    /** Level 1: 3-letter words, each with a picture. */
    short: PictureWord[];
    /** Level 2: 4–5-letter words, each with a picture. */
    medium: PictureWord[];
    /** Level 3: 6–7-letter words with a text clue. */
    long: ClueWord[];
  };
}
