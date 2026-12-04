import { createRng, withAnswer, type Level } from '~/lib/rng';

export type Colour =
  | 'red' | 'yellow' | 'blue' | 'orange' | 'purple' | 'green' | 'white' | 'black'
  | 'lightBlue' | 'darkBlue' | 'pink' | 'darkRed' | 'lightGreen' | 'darkGreen' | 'lightYellow' | 'brown'
  | 'lRed' | 'lGreen' | 'lBlue' | 'lYellow' | 'lMagenta' | 'lCyan' | 'lWhite'
  | 'indigo' | 'violet';

export type Medium = 'paint' | 'tint' | 'light';

const key = (a: Colour, b: Colour) => [a, b].sort().join('+');

/** What two colours make, per medium. Pure and tested. */
export const MIX: Record<Medium, Record<string, Colour>> = {
  paint: {
    [key('red', 'yellow')]: 'orange',
    [key('red', 'blue')]: 'purple',
    [key('blue', 'yellow')]: 'green',
  },
  tint: {
    [key('blue', 'white')]: 'lightBlue',
    [key('blue', 'black')]: 'darkBlue',
    [key('red', 'white')]: 'pink',
    [key('red', 'black')]: 'darkRed',
    [key('green', 'white')]: 'lightGreen',
    [key('green', 'black')]: 'darkGreen',
    [key('yellow', 'white')]: 'lightYellow',
    [key('yellow', 'black')]: 'brown',
  },
  light: {
    [key('lRed', 'lGreen')]: 'lYellow',
    [key('lRed', 'lBlue')]: 'lMagenta',
    [key('lGreen', 'lBlue')]: 'lCyan',
    [key('lYellow', 'lBlue')]: 'lWhite',
  },
};

export const mix = (medium: Medium, a: Colour, b: Colour): Colour | undefined => MIX[medium][key(a, b)];

export const RAINBOW: Colour[] = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'];

export type ColourPuzzle =
  | { mode: 'mix'; medium: Medium; a: Colour; b: Colour; answer: Colour; choices: Colour[] }
  | { mode: 'missing'; medium: Medium; a: Colour; b: Colour; result: Colour; answer: Colour; choices: Colour[] }
  | { mode: 'rainbow'; tray: Colour[] };

export function generate(level: Level, seed: number): ColourPuzzle {
  const rng = createRng(seed);
  if (level === 3 && rng.chance(0.4)) {
    let tray = rng.shuffle(RAINBOW);
    if (tray.every((c, i) => c === RAINBOW[i])) tray = [...tray.slice(1), tray[0]!];
    return { mode: 'rainbow', tray };
  }
  const medium: Medium = level === 1 ? 'paint' : level === 2 ? (rng.chance(0.7) ? 'tint' : 'paint') : 'light';
  const table = MIX[medium];
  const [pair, result] = rng.pick(Object.entries(table));
  const [x, y] = rng.shuffle(pair.split('+') as Colour[]) as [Colour, Colour];
  const results = Object.values(table);
  const ingredients = [...new Set(Object.keys(table).flatMap((k) => k.split('+') as Colour[]))];

  if (rng.chance(level === 1 ? 0.3 : 0.4)) {
    // Which colour is missing? x + ? = result
    const pool = [...new Set([...ingredients, ...results])];
    const distractors = rng.shuffle(pool.filter((c) => c !== y && c !== x && c !== result && mix(medium, x, c) !== result));
    return { mode: 'missing', medium, a: x, b: y, result, answer: y, choices: withAnswer(rng, y, distractors) };
  }
  const distractors = rng.shuffle([...results.filter((c) => c !== result), x, y]);
  return { mode: 'mix', medium, a: x, b: y, answer: result, choices: withAnswer(rng, result, distractors) };
}

/** Display colours. Paints are soft and calm; light colours are bright on a dark panel. */
export const HEX: Record<Colour, string> = {
  red: '#e0605a', yellow: '#f4c84a', blue: '#4a86d6', orange: '#ef8a3c', purple: '#8a5cc2', green: '#5cae5a',
  white: '#ffffff', black: '#2b2a33', lightBlue: '#a9cbf2', darkBlue: '#24467c', pink: '#f2aaa6', darkRed: '#8a2f2b',
  lightGreen: '#b3e0b1', darkGreen: '#2f6b2e', lightYellow: '#fbe7a8', brown: '#8a6a2a',
  lRed: '#ff4d4d', lGreen: '#3ddc5a', lBlue: '#4d6dff', lYellow: '#ffee4d', lMagenta: '#ff4dff', lCyan: '#4dffff', lWhite: '#ffffff',
  indigo: '#4b4fa8', violet: '#a46cc8',
};
