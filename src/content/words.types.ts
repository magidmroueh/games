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

/**
 * A sentence for the sentence train. Each entry in `orders` is one accepted way to say it, written in full
 * with a capital letter and a full stop, using exactly the same words. The first is the usual order.
 */
export interface Sentence {
  orders: string[];
  /** Level 1: a picture id (in the Words picture set) that shows what the sentence is about. */
  picture?: string;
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
  /** Sentence train: put the word carriages in an order that makes sense. */
  sentences: {
    /** Level 1: 3–4 words, each with a picture for children who can't read yet. */
    short: Sentence[];
    /** Level 2: 5–6 words, one order (the capital letter and full stop are clues). */
    medium: Sentence[];
    /** Level 3: 7–8 words; some have more than one accepted order. */
    long: Sentence[];
  };
}
