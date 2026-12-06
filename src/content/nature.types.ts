/** Content for the Nature topic. Pictures are drawn in each game's art.tsx; only names and facts live here. */

/** Every life stage that has a picture. Ids are unique across all life cycles. */
export type StageId =
  | 'butterfly-egg' | 'small-caterpillar' | 'caterpillar' | 'chrysalis' | 'butterfly'
  | 'frogspawn' | 'tadpole' | 'tadpole-legs' | 'froglet' | 'frog'
  | 'sunflower-seed' | 'sprout' | 'seedling' | 'bud' | 'sunflower' | 'seed-head'
  | 'hen-egg' | 'hatching-chick' | 'chick' | 'young-chicken' | 'hen';

export type CycleId = 'butterfly' | 'frog' | 'sunflower' | 'chicken';

export interface LifeStage {
  id: StageId;
  /** Short lower-case name for spoken labels and, from level 2, under the picture. */
  name: string;
  /**
   * Stages that look alike across cycles share a look (every egg, spawn and seed is 'start').
   * A stage is never used as a wrong card in a cycle that has a stage with the same look.
   */
  look?: 'start';
}

export interface LifeCycle {
  id: CycleId;
  /** Lower-case name, e.g. "butterfly". */
  name: string;
  /** Animals give the wrong cards at level 3 ("a card from another animal"). */
  living: 'animal' | 'plant';
  /** The usual four stages, in order. The last stage leads back to the first. */
  stages: StageId[];
  /** The same cycle told in 5–6 stages, for level 3. Contains every basic stage in the same order. */
  detail: StageId[];
}

export interface NatureContent {
  /** Life circles. */
  stages: LifeStage[];
  cycles: LifeCycle[];
}
