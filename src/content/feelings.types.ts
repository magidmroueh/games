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

/** Inner weather: a gentle picture for how today feels inside. */
export const INNER_WEATHERS = ['sunny', 'cloudy', 'foggy', 'rainy', 'stormy', 'windy'] as const;
export type InnerWeather = (typeof INNER_WEATHERS)[number];

/** Small, kind things to try. Only these, no other advice. */
export const CALM_IDEAS = ['breath', 'water', 'stretch', 'draw', 'hug', 'grownUp'] as const;
export type CalmIdea = (typeof CALM_IDEAS)[number];

export interface FeelingsContent {
  /** Display names, one per feeling. */
  feelingNames: Record<Feeling, string>;
  situations: Situation[];
  /** Names for the inner-weather pictures. */
  weatherNames: Record<InnerWeather, string>;
  /** Short names for each calm idea. */
  ideaNames: Record<CalmIdea, string>;
}
