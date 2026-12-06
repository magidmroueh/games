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

/** Animals whose footprints appear in Whose tracks. */
export type TrackAnimalId = 'duck' | 'cat' | 'deer' | 'dog' | 'fox';

/** What a footprint looks like, simplified. Used to draw it and to check that every choice has its own print. */
export interface PrintShape {
  /** Toe marks (a deer hoof counts its two halves). */
  toes: number;
  claws: boolean;
  webbed: boolean;
  hoof: boolean;
  /** Overall outline of one print. */
  outline: 'round' | 'oval' | 'fan' | 'heart';
  /** Rough length of one print, in centimetres. */
  lengthCm: number;
}

export interface TrackAnimal {
  id: TrackAnimalId;
  /** Lower-case name, e.g. "fox". */
  name: string;
  print: PrintShape;
  /** One short sentence about the print, shown once it is found. */
  clue: string;
}

export type TreeId = 'oak' | 'maple' | 'horse-chestnut' | 'birch' | 'beech';

export interface Tree {
  id: TreeId;
  /** Name shown under the tree picture at level 3, e.g. "horse chestnut". */
  name: string;
  /** `look` describes the picture without naming the tree, for screen readers. */
  leaf: { name: string; shape: 'lobed' | 'palmate' | 'compound' | 'triangle' | 'oval'; look: string };
  seed: { name: string; look: string };
  /** One short sentence linking the leaf and seed to the tree, shown once it is found. */
  clue: string;
}

/** Plants and animals in Pond dinner. */
export type LivingId =
  | 'algae' | 'grass' | 'leaves' | 'flowers' | 'rose'
  | 'tadpole' | 'grasshopper' | 'fly' | 'aphid' | 'caterpillar' | 'rabbit'
  | 'ladybird' | 'fish' | 'frog' | 'spider' | 'blue-tit'
  | 'heron' | 'snake' | 'sparrowhawk' | 'fox';

export interface Living {
  id: LivingId;
  /** Lower-case name for one, e.g. "fly". */
  name: string;
  /** Lower-case name for many, e.g. "flies" (or "grass"). */
  plural: string;
  kind: 'plant' | 'animal';
  /** What it eats, among the living things here. Plants eat nothing. */
  eats: LivingId[];
}

/**
 * A small food web: two short chains (a plant and its eater) that both feed the same animal,
 * which is then eaten by a top animal.
 */
export interface FoodWeb {
  arms: [[LivingId, LivingId], [LivingId, LivingId]];
  /** The shared animal, then the animal that eats it. */
  tail: [LivingId, LivingId];
}

export interface NatureContent {
  /** Life circles. */
  stages: LifeStage[];
  cycles: LifeCycle[];
  /** Whose tracks. */
  tracks: {
    animals: TrackAnimal[];
    /** Level 1: three very different prints. Level 2: three alike prints. */
    easy: TrackAnimalId[];
    alike: TrackAnimalId[];
  };
  trees: Tree[];
  /** Pond dinner. Chains run from a plant to the animal that eats it, and so on. */
  food: {
    living: Living[];
    /** Level 1: three links. */
    short: LivingId[][];
    /** Level 2: four links. */
    long: LivingId[][];
    /** Level 3. */
    webs: FoodWeb[];
  };
}
