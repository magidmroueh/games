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
  world: {
    // The seven-continent model taught in English-speaking schools (e.g. National Geographic
    // Education, "Continent"). Oceania is Australia with New Zealand and the nearby Pacific islands.
    continents: {
      africa: 'Africa',
      antarctica: 'Antarctica',
      asia: 'Asia',
      europe: 'Europe',
      'north-america': 'North America',
      oceania: 'Oceania',
      'south-america': 'South America',
    },
    // The five oceans as recognised by NOAA ("How many oceans are there?", oceanservice.noaa.gov)
    // and the IHO. Label spots are open water inside each ocean, chosen to sit clear of land on the map.
    oceans: {
      pacific: { name: 'Pacific Ocean', short: 'Pacific', label: [-140, 0] },
      atlantic: { name: 'Atlantic Ocean', short: 'Atlantic', label: [-38, 27] },
      indian: { name: 'Indian Ocean', short: 'Indian', label: [78, -22] },
      southern: { name: 'Southern Ocean', short: 'Southern', label: [20, -58] },
      // The Arctic Ocean surrounds the North Pole, which is the flat top edge of the world map.
      arctic: { name: 'Arctic Ocean', short: 'Arctic', label: [0, 90] },
    },
    // "Largest countries of Europe": by total area, counting only countries that lie wholly or mostly
    // in Europe. Russia, Turkey and Kazakhstan are left out because most of their land is in Asia.
    // France is metropolitan France (without overseas regions); Norway is mainland Norway.
    // Source: CIA World Factbook, "Area" field (2024). The next largest, Greece, has 131,957 km².
    europe: {
      ukraine: { name: 'Ukraine', area: 603_550 },
      france: { name: 'France', area: 551_500 },
      spain: { name: 'Spain', area: 505_370 },
      sweden: { name: 'Sweden', area: 450_295 },
      germany: { name: 'Germany', area: 357_022 },
      finland: { name: 'Finland', area: 338_145 },
      norway: { name: 'Norway', area: 323_802 },
      poland: { name: 'Poland', area: 312_685 },
      italy: { name: 'Italy', area: 301_340 },
      'united-kingdom': { name: 'United Kingdom', area: 243_610 },
      romania: { name: 'Romania', area: 238_391 },
      belarus: { name: 'Belarus', area: 207_600 },
    },
  },
  birdsEye: {
    objects: {
      tree: 'a tree',
      house: 'a house',
      car: 'a car',
      tent: 'a tent',
      pond: 'a pond',
      rock: 'a rock',
    },
  },
};
