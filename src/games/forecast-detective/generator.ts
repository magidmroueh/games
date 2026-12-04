import { createRng, withAnswer, type Level } from '~/lib/rng';

export type Temp = 'cold' | 'mild' | 'hot';
export type Wind = 'calm' | 'breezy' | 'windy';
export type Sky = 'clear' | 'puffy' | 'dark' | 'low';
export type Weather = 'sunny' | 'cloudy' | 'rain' | 'snow' | 'windy' | 'fog' | 'storm';

export interface Clues {
  temp: Temp;
  wind: Wind;
  sky: Sky;
}

export interface ForecastPuzzle {
  clues: Clues;
  answer: Weather;
  choices: Weather[];
}

const TEMPS: Temp[] = ['cold', 'mild', 'hot'];
const WINDS: Wind[] = ['calm', 'breezy', 'windy'];
const SKIES: Sky[] = ['clear', 'puffy', 'dark', 'low'];

/** The simple, kid-sized rules the game teaches. Pure, used by the game and tests. */
export function forecast({ temp, wind, sky }: Clues): Weather {
  if (sky === 'dark') {
    if (temp === 'hot' && wind === 'windy') return 'storm';
    return temp === 'cold' ? 'snow' : 'rain';
  }
  if (sky === 'low') return wind === 'calm' ? 'fog' : 'cloudy';
  return wind === 'windy' ? 'windy' : 'sunny';
}

export const POOLS: Record<Level, Weather[]> = {
  1: ['sunny', 'rain', 'snow'],
  2: ['sunny', 'rain', 'snow', 'windy', 'fog', 'cloudy'],
  3: ['sunny', 'rain', 'snow', 'windy', 'fog', 'cloudy', 'storm'],
};

export function generate(level: Level, seed: number, source: ScenarioSource = offlineSource): ForecastPuzzle {
  const rng = createRng(seed);
  const clues = source(level, seed);
  const answer = forecast(clues);
  const pool = POOLS[level].includes(answer) ? POOLS[level] : POOLS[3];
  return { clues, answer, choices: withAnswer(rng, answer, rng.shuffle(pool)) };
}

/**
 * Where tomorrow's clues come from. The default makes them up offline.
 * To use a real forecast later, write a source that returns
 * `cluesFromObservation(...)` and pass it to `generate`.
 */
export type ScenarioSource = (level: Level, seed: number) => Clues;

export const offlineSource: ScenarioSource = (level, seed) => {
  const rng = createRng(seed ^ 0x5eed);
  const answer = rng.pick(POOLS[level]);
  // Level 1 keeps the clues very clear: no "breezy", no "puffy".
  const temps = TEMPS;
  const winds = level === 1 ? (['calm', 'windy'] as Wind[]) : WINDS;
  const skies = level === 1 ? (['clear', 'dark'] as Sky[]) : SKIES;
  const options: Clues[] = [];
  for (const temp of temps) for (const wind of winds) for (const sky of skies) {
    const c = { temp, wind, sky };
    if (forecast(c) !== answer) continue;
    if (level === 1 && answer !== 'sunny' && wind === 'windy') continue;
    if (level === 1 && answer === 'sunny' && wind === 'windy') continue;
    if (answer === 'snow' && wind === 'windy' && level < 3) continue;
    options.push(c);
  }
  return rng.pick(options);
};

/** Hook for real data: turn a forecast observation into the three clues. */
export interface Observation {
  tempC: number;
  windKph: number;
  /** 0–100 */
  cloudCover: number;
  /** 0–100 */
  precipitationChance: number;
  /** Visibility in km, if known. */
  visibilityKm?: number;
}

export function cluesFromObservation(o: Observation): Clues {
  const temp: Temp = o.tempC <= 2 ? 'cold' : o.tempC >= 25 ? 'hot' : 'mild';
  const wind: Wind = o.windKph < 12 ? 'calm' : o.windKph < 30 ? 'breezy' : 'windy';
  const sky: Sky =
    o.precipitationChance >= 60
      ? 'dark'
      : o.visibilityKm !== undefined && o.visibilityKm < 1
        ? 'low'
        : o.cloudCover >= 30
          ? 'puffy'
          : 'clear';
  return { temp, wind, sky };
}
