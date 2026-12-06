import type { GeographyContent } from '../geography.types';

/** English content for the Geography topic. */
export const geography: GeographyContent = {
  compass: {
    // The 8 main points of the compass (cardinal and intercardinal), as in the
    // Oxford English Dictionary; British spelling hyphenates "north-east".
    directions: {
      N: 'north',
      NE: 'north-east',
      E: 'east',
      SE: 'south-east',
      S: 'south',
      SW: 'south-west',
      W: 'west',
      NW: 'north-west',
    },
    landmarks: {
      tree: 'the tree',
      house: 'the house',
      pond: 'the pond',
      rock: 'the rock',
      flowers: 'the flowers',
      tent: 'the tent',
      well: 'the well',
      bridge: 'the bridge',
    },
    treasures: {
      kite: 'a kite',
      nest: "a bird's nest",
      chest: 'a treasure chest',
    },
  },
};
