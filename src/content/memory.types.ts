/** Content for the Memory topic. Pictures are drawn in each game's art.tsx; only names and facts live here. */

/** Pictures on the plain (identical) pair cards. */
export type PairThingId = 'sun' | 'moon' | 'star' | 'leaf' | 'fish' | 'boat' | 'apple' | 'flower' | 'kite' | 'shell';

/** Animals drawn with their young for the related pairs. */
export type AnimalId = 'cat' | 'dog' | 'cow' | 'sheep' | 'duck' | 'hen' | 'pig' | 'frog';

export interface NamedThing<Id extends string> {
  id: Id;
  /** Lower-case name, used in spoken labels (and under the picture where reading is expected). */
  name: string;
}

export interface AnimalWithYoung {
  id: AnimalId;
  /** The grown-up animal, e.g. "cat". */
  name: string;
  /** The usual English name for its young, e.g. "kitten". */
  young: string;
}

/** Everyday objects in the "what changed" scene. Each can be drawn in any scene colour. */
export type SceneThingId =
  | 'ball' | 'cup' | 'hat' | 'sock' | 'book' | 'kite' | 'boat' | 'bell'
  | 'car' | 'umbrella' | 'bucket' | 'mitten' | 'drum' | 'house' | 'balloon' | 'star';

/** Colours used in the "what changed" scene. */
export type ColourId = 'red' | 'blue' | 'yellow' | 'green' | 'purple';

export interface MemoryContent {
  pairThings: NamedThing<PairThingId>[];
  animals: AnimalWithYoung[];
  sceneThings: NamedThing<SceneThingId>[];
  colours: NamedThing<ColourId>[];
}
