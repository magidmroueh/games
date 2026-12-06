import { content } from '~/content';
import { BASIC_FEELINGS, FEELINGS, type Feeling, type Situation } from '~/content/feelings.types';
import { createRng, type Level } from '~/lib/rng';

export interface FacesPuzzle {
  situation: Situation;
  /** The four faces to choose from. */
  faces: Feeling[];
  /** How many feelings to pick: 1, or 2 at level 3. */
  pick: 1 | 2;
}

export const situationsFor = (level: Level) => content.feelings.situations.filter((s) => s.level === level);

export const isAccepted = (p: FacesPuzzle, f: Feeling) => p.situation.accept.includes(f);

/** Two different faces that both fit the situation. */
export const isGoodPair = (p: FacesPuzzle, a: Feeling, b: Feeling) => a !== b && isAccepted(p, a) && isAccepted(p, b);

export function generate(level: Level, seed: number): FacesPuzzle {
  const rng = createRng(seed);
  const situation = rng.pick(situationsFor(level));
  const fits = situation.accept;
  const others = rng.shuffle(FEELINGS.filter((f) => !fits.includes(f)));
  if (level === 1) return { situation, faces: rng.shuffle(BASIC_FEELINGS), pick: 1 };
  if (level === 2) return { situation, faces: rng.shuffle([rng.pick(fits), ...others.slice(0, 3)]), pick: 1 };
  return { situation, faces: rng.shuffle([...rng.shuffle(fits).slice(0, 2), ...others.slice(0, 2)]), pick: 2 };
}
