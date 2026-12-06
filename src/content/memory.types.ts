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

export interface MemoryContent {
  pairThings: NamedThing<PairThingId>[];
  animals: AnimalWithYoung[];
}
