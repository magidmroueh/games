import type { NatureContent } from '../nature.types';

export const nature: NatureContent = {
  stages: [
    // Butterfly. Source: Butterfly Conservation, "Butterfly life cycle": egg, caterpillar (larva),
    // chrysalis (pupa), adult. The caterpillar grows and sheds its skin several times before it pupates.
    { id: 'butterfly-egg', name: 'butterfly eggs', look: 'start' },
    { id: 'small-caterpillar', name: 'tiny caterpillar' },
    { id: 'caterpillar', name: 'caterpillar' },
    { id: 'chrysalis', name: 'chrysalis' },
    { id: 'butterfly', name: 'butterfly' },
    // Common frog. Source: Froglife, "Common frog": frogspawn, tadpole, tadpole with legs, froglet, adult frog.
    { id: 'frogspawn', name: 'frogspawn', look: 'start' },
    { id: 'tadpole', name: 'tadpole' },
    { id: 'tadpole-legs', name: 'tadpole with legs' },
    { id: 'froglet', name: 'froglet' },
    { id: 'frog', name: 'frog' },
    // Sunflower. Source: Royal Horticultural Society (RHS), "How to grow sunflowers": a seed germinates
    // (root and shoot), grows into a seedling, forms a bud, flowers, and the flower head ripens into seeds.
    { id: 'sunflower-seed', name: 'sunflower seed', look: 'start' },
    { id: 'sprout', name: 'sprouting seed' },
    { id: 'seedling', name: 'seedling' },
    { id: 'bud', name: 'flower bud' },
    { id: 'sunflower', name: 'sunflower' },
    { id: 'seed-head', name: 'seed head' },
    // Chicken. Source: BBC Bitesize KS2 Science, "Life cycles of animals": egg, chick hatching, chick,
    // young chicken, adult hen, which lays eggs.
    { id: 'hen-egg', name: 'egg', look: 'start' },
    { id: 'hatching-chick', name: 'chick hatching' },
    { id: 'chick', name: 'chick' },
    { id: 'young-chicken', name: 'young chicken' },
    { id: 'hen', name: 'hen' },
  ],
  // Sources as above, per stage.
  cycles: [
    {
      id: 'butterfly',
      name: 'butterfly',
      living: 'animal',
      stages: ['butterfly-egg', 'caterpillar', 'chrysalis', 'butterfly'],
      detail: ['butterfly-egg', 'small-caterpillar', 'caterpillar', 'chrysalis', 'butterfly'],
    },
    {
      id: 'frog',
      name: 'frog',
      living: 'animal',
      stages: ['frogspawn', 'tadpole', 'froglet', 'frog'],
      detail: ['frogspawn', 'tadpole', 'tadpole-legs', 'froglet', 'frog'],
    },
    {
      id: 'sunflower',
      name: 'sunflower',
      living: 'plant',
      stages: ['sunflower-seed', 'seedling', 'bud', 'sunflower'],
      detail: ['sunflower-seed', 'sprout', 'seedling', 'bud', 'sunflower', 'seed-head'],
    },
    {
      id: 'chicken',
      name: 'chicken',
      living: 'animal',
      stages: ['hen-egg', 'hatching-chick', 'chick', 'hen'],
      detail: ['hen-egg', 'hatching-chick', 'chick', 'young-chicken', 'hen'],
    },
  ],
  // Footprints. Sources: The Wildlife Trusts, "Animal tracks and signs" spotter sheet; Woodland Trust,
  // "How to identify animal tracks". Ducks have webbed feet with three forward toes (the small back toe
  // rarely shows). Deer have split (cloven) hooves that leave a heart-shaped print. Cats have four round toes
  // and pull their claws in, so no claw marks show. Dogs have four toes with claw marks and wider prints.
  // A fox print looks like a small dog's but is narrower and more oval, with the front toes further forward.
  tracks: {
    animals: [
      {
        id: 'duck',
        name: 'duck',
        print: { toes: 3, claws: false, webbed: true, hoof: false, outline: 'fan', lengthCm: 6 },
        clue: 'Webbed feet with three toes.',
      },
      {
        id: 'cat',
        name: 'cat',
        print: { toes: 4, claws: false, webbed: false, hoof: false, outline: 'round', lengthCm: 3.5 },
        clue: 'Four round toes and no claw marks.',
      },
      {
        id: 'deer',
        name: 'deer',
        print: { toes: 2, claws: false, webbed: false, hoof: true, outline: 'heart', lengthCm: 6 },
        clue: 'A split hoof, shaped like a heart.',
      },
      {
        id: 'dog',
        name: 'dog',
        print: { toes: 4, claws: true, webbed: false, hoof: false, outline: 'round', lengthCm: 7 },
        clue: 'Four toes with claw marks, and big.',
      },
      {
        id: 'fox',
        name: 'fox',
        print: { toes: 4, claws: true, webbed: false, hoof: false, outline: 'oval', lengthCm: 5 },
        clue: 'Like a small dog, but narrow and oval.',
      },
    ],
    easy: ['duck', 'cat', 'deer'],
    alike: ['dog', 'fox', 'cat'],
  },
  // Trees. Source: Woodland Trust, "British trees" identification pages for English oak, field maple,
  // horse chestnut, silver birch and common beech.
  trees: [
    {
      id: 'oak',
      name: 'oak',
      leaf: { name: 'oak leaf', shape: 'lobed', look: 'a leaf with rounded lobes' },
      seed: { name: 'acorn', look: 'a nut sitting in a little cup' },
      clue: 'Oaks have lobed leaves and acorns.',
    },
    {
      id: 'maple',
      name: 'maple',
      leaf: { name: 'maple leaf', shape: 'palmate', look: 'a leaf shaped like an open hand, with five lobes' },
      seed: { name: 'winged maple seed', look: 'a pair of seeds with long wings' },
      clue: 'Maples have hand-shaped leaves and winged seeds that spin.',
    },
    {
      id: 'horse-chestnut',
      name: 'horse chestnut',
      leaf: { name: 'horse chestnut leaf', shape: 'compound', look: 'a leaf made of seven leaflets spreading from one stalk' },
      seed: { name: 'conker', look: 'a shiny brown nut next to a spiky green case' },
      clue: 'Horse chestnuts have leaves made of 5 to 7 leaflets, and conkers.',
    },
    {
      id: 'birch',
      name: 'birch',
      leaf: { name: 'birch leaf', shape: 'triangle', look: 'a small triangle-shaped leaf with a toothed edge' },
      seed: { name: 'birch catkin', look: 'a hanging catkin full of tiny seeds' },
      clue: 'Birches have small toothed, triangle-shaped leaves and catkins full of tiny seeds.',
    },
    {
      id: 'beech',
      name: 'beech',
      leaf: { name: 'beech leaf', shape: 'oval', look: 'an oval leaf with a wavy edge' },
      seed: { name: 'beechnut', look: 'small three-sided nuts in an open, bristly case' },
      clue: 'Beeches have oval leaves with wavy edges, and beechnuts in a spiky case.',
    },
  ],
};
