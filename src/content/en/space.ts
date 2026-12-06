import type { SpaceContent } from '../space.types';

/** English content for the Space topic. */
export const space: SpaceContent = {
  // NASA Planetary Fact Sheet (nssdc.gsfc.nasa.gov/planetary/factsheet), metric values:
  // "Diameter" (km), "Distance from Sun" (10⁶ km), "Orbital Period" (days) and "Gravity" (m/s²).
  // For Jupiter, Saturn, Uranus and Neptune the fact sheet gives gravity at the 1 bar level
  // (the cloud tops): these giant planets have no solid surface.
  planets: {
    mercury: { name: 'Mercury', distanceMkm: 57.9, diameterKm: 4879, yearDays: 88.0, gravity: 3.7, solidGround: true },
    venus: { name: 'Venus', distanceMkm: 108.2, diameterKm: 12104, yearDays: 224.7, gravity: 8.9, solidGround: true },
    earth: { name: 'Earth', distanceMkm: 149.6, diameterKm: 12756, yearDays: 365.2, gravity: 9.8, solidGround: true },
    mars: { name: 'Mars', distanceMkm: 228.0, diameterKm: 6792, yearDays: 687.0, gravity: 3.7, solidGround: true },
    jupiter: { name: 'Jupiter', distanceMkm: 778.5, diameterKm: 142984, yearDays: 4331, gravity: 23.1, solidGround: false },
    saturn: { name: 'Saturn', distanceMkm: 1432.0, diameterKm: 120536, yearDays: 10747, gravity: 9.0, solidGround: false },
    uranus: { name: 'Uranus', distanceMkm: 2867.0, diameterKm: 51118, yearDays: 30589, gravity: 8.7, solidGround: false },
    neptune: { name: 'Neptune', distanceMkm: 4515.0, diameterKm: 49528, yearDays: 59800, gravity: 11.0, solidGround: false },
  },
  // NASA Moon Fact Sheet (nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html):
  // mean diameter 3475 km, surface gravity 1.62 m/s².
  moon: { name: 'Moon', inSentence: 'the Moon', diameterKm: 3475, gravity: 1.62, solidGround: true },
  earth: {
    // NASA Earth Fact Sheet: obliquity to orbit 23.44°, given here to one decimal place.
    axialTilt: 23.4,
    // An example latitude for towns north and south of the equator (London is at about 51°N).
    exampleLatitude: 50,
  },
};
