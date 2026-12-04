/**
 * Every user-facing string lives here. To add German later, copy `en` into a
 * `de: Messages` object and translate; TypeScript will flag any missing key.
 * Keep kid-facing instructions to 3–5 words.
 */
const en = {
  app: {
    name: 'Quiet Games',
    tagline: 'Calm games to learn and wonder',
  },
  common: {
    back: 'Back to games',
    next: 'Next',
    home: 'Home',
    playAgain: 'Play again',
    allDone: 'All done for now',
    allDoneSub: 'Time for a little rest.',
    level: (n: number) => `Level ${n} of 3`,
    yes: 'Yes',
    no: 'No',
    reset: 'Start over',
    tryThis: 'Try this one',
  },
  categories: {
    math: 'Math',
    science: 'Science',
    create: 'Create',
  },
  settings: {
    title: 'Grown-up settings',
    gearLabel: 'Settings for grown-ups',
    close: 'Close settings',
    theme: 'Theme',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    sound: 'Soft sounds',
    soundOn: 'On',
    soundOff: 'Off',
    levels: 'Level for each game',
    level: 'Level',
    levelAges: ['Ages 5–6', 'Ages 7–8', 'Ages 9–10'] as string[],
    privacy: 'Nothing leaves this device. No accounts, no tracking.',
  },
  games: {
    'star-paths': { title: 'Star paths', blurb: 'Count to draw the stars' },
    'rain-jars': { title: 'Rain jars', blurb: 'Pour just the right amount' },
    'scarf-patterns': { title: 'Scarf patterns', blurb: 'Find the missing stripe' },
    'thermometer-hop': { title: 'Thermometer hop', blurb: 'Hop up and down the line' },
    'garden-rows': { title: 'Garden rows', blurb: 'Plant rows of sprouts' },
    'moon-slices': { title: 'Moon slices', blurb: 'How much moon is lit?' },
    'cloud-scale': { title: 'Cloud scale', blurb: 'Balance the mystery box' },
    'forecast-detective': { title: 'Forecast detective', blurb: 'Read the clues, guess the sky' },
    'water-journey': { title: "Water's journey", blurb: 'Follow a raindrop around' },
    'float-or-sink': { title: 'Float or sink', blurb: 'Guess, then drop it in' },
    'colour-mixer': { title: 'Colour mixer', blurb: 'Mix colours and see' },
    'seed-lab': { title: 'Seed lab', blurb: 'Grow seeds with care' },
    'shadow-clock': { title: 'Shadow clock', blurb: 'Move the sun, watch the shadow' },
    'snowflake-maker': { title: 'Snowflake maker', blurb: 'Draw once, see six' },
    'paper-boat': { title: 'Paper boat', blurb: 'Plan the wind, sail home' },
  } as Record<string, { title: string; blurb: string }>,
  play: {
    starPaths: {
      countUp: 'Tap stars in order',
      skip: (n: number) => `Count by ${n}s`,
      back: (n: number) => `Count back by ${n}s`,
      star: (n: number) => `Star ${n}`,
      startHere: (n: number) => `Start at ${n}`,
    },
    rainJars: {
      fillLine: 'Fill to the line',
      make: (n: number) => `Make ${n} cups`,
      rain: 'Add a raindrop',
      pourOut: 'Pour one out',
      fill: (jar: number) => `Fill jar ${jar} with rain`,
      empty: (jar: number) => `Empty jar ${jar}`,
      pour: (from: number, to: number) => `Pour jar ${from} into jar ${to}`,
      jar: (n: number, amount: number, cap: number) => `Jar ${n}: ${amount} of ${cap} cups`,
    },
    scarf: {
      prompt: 'Which stripe is missing?',
      colors: { sky: 'blue', sun: 'yellow', plum: 'purple', leaf: 'green', coral: 'orange' } as Record<string, string>,
      stripe: (color: string, wide: boolean, num?: number) =>
        `${wide ? 'wide ' : ''}${color} stripe${num !== undefined ? ` with ${num}` : ''}`,
      missing: 'missing stripe',
      scarf: 'Striped scarf',
    },
    thermo: {
      prompt: 'Slide to the answer',
      marker: 'Thermometer marker',
      start: 'start',
    },
    garden: {
      count: 'How many sprouts?',
      build: (rows: number, cols: number) => `Plant ${rows} rows of ${cols}`,
      row: (n: number) => `Garden bed ${n}`,
      planted: (n: number) => `Bed ${n}, planted`,
      split: 'How many in all?',
      garden: (rows: number, cols: number) => `${rows} rows of ${cols} sprouts`,
    },
    moon: {
      name: 'How much is lit?',
      fraction: 'Which fraction is lit?',
      compare: 'Which has more light?',
      equivalent: 'Find the same amount',
      words: { whole: 'Whole', half: 'Half', quarter: 'Quarter' } as Record<string, string>,
      sides: { left: 'Left moon', same: 'The same', right: 'Right moon' } as Record<string, string>,
      same: 'Same',
      frac: (n: number, d: number) => `${n} out of ${d}`,
      moon: (n: number, d: number) => `Moon with ${n} of ${d} slices lit`,
    },
    scale: {
      prompt: 'How heavy is the box?',
      scale: (boxes: number, extra: number, right: number) =>
        `Balanced scale: ${boxes} mystery ${boxes > 1 ? 'boxes' : 'box'}${extra ? ` and ${extra} blocks` : ''} on the left, ${right} blocks on the right`,
      blocks: (n: number) => `${n} ${n === 1 ? 'block' : 'blocks'}`,
    },
    forecast: {
      prompt: "Tomorrow's weather?",
      clues: 'Weather clues',
      temp: { cold: 'Cold air', mild: 'Mild air', hot: 'Hot air' } as Record<string, string>,
      wind: { calm: 'No wind', breezy: 'A breeze', windy: 'Strong wind' } as Record<string, string>,
      sky: { clear: 'Clear sky', puffy: 'Fluffy clouds', dark: 'Dark clouds', low: 'Low grey clouds' } as Record<string, string>,
      weather: {
        sunny: 'Sunny', cloudy: 'Cloudy', rain: 'Rain', snow: 'Snow', windy: 'Windy', fog: 'Fog', storm: 'Storm',
      } as Record<string, string>,
      why: {
        sunny: 'Few clouds and gentle wind: a sunny day.',
        cloudy: 'Low clouds with wind keep it grey.',
        rain: 'Dark clouds and warm air bring rain.',
        snow: 'Dark clouds and cold air bring snow.',
        windy: 'A wind sock flying straight out means wind.',
        fog: 'Low clouds and no wind make fog.',
        storm: 'Hot air, dark clouds and wind make storms.',
      } as Record<string, string>,
    },
    water: {
      prompt: 'Put each step in place',
      landscape: 'A landscape with sea, mountain, tree and sky',
      slot: (n: number) => `Empty spot ${n}`,
      filled: (name: string) => `Spot: ${name}`,
      simple: {
        evaporation: 'Water rises', condensation: 'Clouds form', precipitation: 'Rain falls',
        collection: 'Water gathers', groundwater: 'Soaks in', plants: 'Plants breathe out',
      } as Record<string, string>,
      named: {
        evaporation: 'Evaporation', condensation: 'Condensation', precipitation: 'Precipitation',
        collection: 'Collection', groundwater: 'Groundwater', plants: 'Plants',
      } as Record<string, string>,
    },
  },
};

export type Messages = typeof en;
export const messages: Record<'en', Messages> = { en };
export const m: Messages = messages.en;
