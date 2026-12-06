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

/** Words that all rhyme with each other. */
export interface RhymeGroup {
  /**
   * The shared rhyme sound. For same-spelling groups it is the shared ending (every word ends with it);
   * for mixed-spelling groups it is a plain label. Different groups never share a sound.
   */
  sound: string;
  words: string[];
  /** Words of this group that have a picture (picture id = the word). Level 1 kites use only these. */
  pictures?: string[];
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
  /** Rhyme kites: tie kites whose words rhyme. */
  rhymes: {
    /** Levels 1 and 2: rhymes spelled the same way (cat, hat). */
    sameSpelling: RhymeGroup[];
    /** Level 3: rhymes spelled differently (blue, shoe, two). */
    mixedSpelling: RhymeGroup[];
  };
}
