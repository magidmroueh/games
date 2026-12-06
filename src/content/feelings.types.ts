/** Feelings topic content: everyday situations and the names of feelings. */

export const FEELINGS = ['happy', 'sad', 'angry', 'worried', 'surprised', 'calm', 'proud', 'shy'] as const;
export type Feeling = (typeof FEELINGS)[number];

/** The four feelings used at level 1: the most clearly different faces. */
export const BASIC_FEELINGS = ['happy', 'sad', 'angry', 'surprised'] as const satisfies readonly Feeling[];

/** Small picture shown next to a situation (drawn by the feeling-faces game). */
export const SCENE_ICONS = [
  'cake', 'icecream', 'tower', 'gift', 'house', 'balloon', 'crayons', 'snow', 'ball', 'sandcastle', 'queue', 'grandma',
  'puzzle', 'bike', 'cloud', 'teddy', 'stage', 'chair', 'book', 'shoes', 'pencil', 'picture', 'pop', 'wave',
  'school', 'goal', 'baby', 'sorry', 'party', 'pool', 'goodbye', 'puppy', 'race',
] as const;
export type SceneIcon = (typeof SCENE_ICONS)[number];

export interface Situation {
  /** Stable id, unique across all levels. */
  id: string;
  /** Level 1–3. Level 3 situations ask for two feelings that fit together. */
  level: 1 | 2 | 3;
  /** One short, gentle, everyday sentence. */
  text: string;
  icon: SceneIcon;
  /** EVERY feeling that is a fair answer. Any one of them is accepted (any two at level 3). */
  accept: Feeling[];
}

export interface FeelingsContent {
  /** Display names, one per feeling. */
  feelingNames: Record<Feeling, string>;
  situations: Situation[];
}
