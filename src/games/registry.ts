import type { GameDef } from './types';
import { starPaths } from './star-paths';
import { rainJars } from './rain-jars';
import { scarfPatterns } from './scarf-patterns';
import { thermometerHop } from './thermometer-hop';
import { gardenRows } from './garden-rows';
import { moonSlices } from './moon-slices';
import { cloudScale } from './cloud-scale';
import { forecastDetective } from './forecast-detective';
import { waterJourney } from './water-journey';
import { floatOrSink } from './float-or-sink';
import { colourMixer } from './colour-mixer';
import { seedLab } from './seed-lab';
import { shadowClock } from './shadow-clock';
import { snowflakeMaker } from './snowflake-maker';
import { paperBoat } from './paper-boat';
import { freeDraw } from './free-draw';
import { coinJar } from './coin-jar';
import { shapeHarbour } from './shape-harbour';
import { sunbeamMirrors } from './sunbeam-mirrors';
import { lanternCircuit } from './lantern-circuit';
import { raindropRun } from './raindrop-run';
import { rainMusic } from './rain-music';
import { weatherGrid } from './weather-grid';
import { islandBridges } from './island-bridges';
import { lanternNumbers } from './lantern-numbers';
import { windChime } from './wind-chime';
import { windmillGears } from './windmill-gears';
import { steppingStones } from './stepping-stones';
import { breathingCloud } from './breathing-cloud';
import { feelingFaces } from './feeling-faces';
import { weatherInside } from './weather-inside';
import { quietPairs } from './quiet-pairs';
import { whatChanged } from './what-changed';
import { fireflyEcho } from './firefly-echo';
import { letterPond } from './letter-pond';
import { rhymeKites } from './rhyme-kites';
import { sentenceTrain } from './sentence-train';
import { compassWalk } from './compass-walk';
import { worldPuzzle } from './world-puzzle';
import { birdsEyeView } from './birds-eye-view';
import { pixelQuilt } from './pixel-quilt';
import { mirrorHalf } from './mirror-half';
import { patternTiles } from './pattern-tiles';
import { rhythmRain } from './rhythm-rain';
import { highOrLow } from './high-or-low';
import { echoTune } from './echo-tune';
import { clockGarden } from './clock-garden';
import { myDay } from './my-day';
import { marketList } from './market-list';
import { lifeCircles } from './life-circles';
import { whoseTracks } from './whose-tracks';
import { pondDinner } from './pond-dinner';
import { planetLineUp } from './planet-line-up';
import { dayAndNight } from './day-and-night';
import { gravityHop } from './gravity-hop';
import { bridgeBuilder } from './bridge-builder';
import { tallTower } from './tall-tower';
import { leverLift } from './lever-lift';

/** Order matters: it is the order on the home screen within each category. */
export const GAMES: GameDef[] = [
  // Math
  starPaths,
  thermometerHop,
  gardenRows,
  moonSlices,
  cloudScale,
  coinJar,
  shapeHarbour,
  // Logic
  paperBoat,
  scarfPatterns,
  rainJars,
  // Science
  forecastDetective,
  waterJourney,
  floatOrSink,
  colourMixer,
  seedLab,
  shadowClock,
  sunbeamMirrors,
  lanternCircuit,
  raindropRun,
  // Brain teasers
  weatherGrid,
  islandBridges,
  lanternNumbers,
  windChime,
  windmillGears,
  steppingStones,
  // Create
  snowflakeMaker,
  freeDraw,
  rainMusic,
  breathingCloud,
  feelingFaces,
  weatherInside,
  quietPairs,
  whatChanged,
  fireflyEcho,
  // Words
  letterPond,
  rhymeKites,
  sentenceTrain,
  compassWalk,
  worldPuzzle,
  birdsEyeView,
  pixelQuilt,
  mirrorHalf,
  patternTiles,
  rhythmRain,
  highOrLow,
  echoTune,
  // Everyday life
  clockGarden,
  myDay,
  marketList,
  // Nature
  lifeCircles,
  whoseTracks,
  pondDinner,
  planetLineUp,
  dayAndNight,
  gravityHop,
  bridgeBuilder,
  tallTower,
  leverLift,
];

export function getGame(id: string): GameDef | undefined {
  return GAMES.find((g) => g.meta.id === id);
}
