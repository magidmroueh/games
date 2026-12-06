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
};
