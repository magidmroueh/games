import { createRng, withAnswer, type Level, type Rng } from '~/lib/rng';

export const COLORS = ['sky', 'sun', 'plum', 'leaf', 'coral'] as const;
export type StripeColor = (typeof COLORS)[number];

export interface Stripe {
  color: StripeColor;
  wide: boolean;
  num?: number;
}

export type ScarfMode = 'AB' | 'ABB' | 'ABC' | 'growing' | 'twoAttr' | 'numbers';

export interface ScarfPuzzle {
  mode: ScarfMode;
  stripes: Stripe[];
  missing: number;
  choices: Stripe[];
}

export const sameStripe = (a: Stripe, b: Stripe) => a.color === b.color && a.wide === b.wide && a.num === b.num;

function colors(rng: Rng, n: number): StripeColor[] {
  return rng.shuffle(COLORS).slice(0, n);
}

function repeat<T>(unit: T[], length: number): T[] {
  return Array.from({ length }, (_, i) => unit[i % unit.length]!);
}

export function generate(level: Level, seed: number): ScarfPuzzle {
  const rng = createRng(seed);
  const mode: ScarfMode =
    level === 1 ? rng.pick(['AB', 'ABB'] as const) : level === 2 ? rng.pick(['ABC', 'growing'] as const) : rng.pick(['twoAttr', 'numbers'] as const);

  let stripes: Stripe[];
  let period = 1;
  if (mode === 'AB' || mode === 'ABB' || mode === 'ABC') {
    const [a, b, c] = colors(rng, 3) as [StripeColor, StripeColor, StripeColor];
    const unit = mode === 'AB' ? [a, b] : mode === 'ABB' ? [a, b, b] : [a, b, c];
    period = unit.length;
    stripes = repeat(unit, period === 2 ? 8 : 9).map((color) => ({ color, wide: false }));
  } else if (mode === 'growing') {
    const [a, b] = colors(rng, 2) as [StripeColor, StripeColor];
    // A B  A B B  A B B B  → the B-run grows by one each time.
    const seq: StripeColor[] = [];
    for (let run = 1; run <= 3; run++) seq.push(a, ...Array<StripeColor>(run).fill(b));
    stripes = seq.map((color) => ({ color, wide: false }));
  } else if (mode === 'twoAttr') {
    const colorUnit = colors(rng, rng.pick([2, 3]));
    const widthUnit = rng.pick([[false, true], [false, false, true], [true, false, false]]);
    period = lcm(colorUnit.length, widthUnit.length);
    const length = Math.max(9, period * 2);
    stripes = Array.from({ length }, (_, i) => ({
      color: colorUnit[i % colorUnit.length]!,
      wide: widthUnit[i % widthUnit.length]!,
    }));
  } else {
    const start = rng.int(1, 9);
    const step = rng.int(2, 9);
    const growing = rng.chance(0.3);
    const [a, b] = colors(rng, 2) as [StripeColor, StripeColor];
    let v = start;
    stripes = Array.from({ length: 7 }, (_, i) => {
      const s: Stripe = { color: i % 2 ? b : a, wide: false, num: v };
      v += growing ? i + 1 : step;
      return s;
    });
  }

  // Hide one stripe after at least one full pattern unit has been shown.
  const first = mode === 'growing' ? 5 : mode === 'numbers' ? 3 : Math.min(stripes.length - 1, period * 2 - 1 + (period === 2 ? 1 : 0));
  const missing = rng.int(Math.min(first, stripes.length - 1), stripes.length - 1);
  const answer = stripes[missing]!;

  let distractors: Stripe[];
  if (mode === 'numbers') {
    const n = answer.num!;
    distractors = rng.shuffle([n + 1, n - 1, n + 2, n - 2, n + 10].filter((x) => x > 0)).map((num) => ({ ...answer, num }));
  } else if (mode === 'twoAttr') {
    const other = COLORS.filter((c) => c !== answer.color);
    distractors = [
      { color: answer.color, wide: !answer.wide },
      { color: rng.pick(other), wide: answer.wide },
      { color: rng.pick(other), wide: !answer.wide },
    ];
  } else {
    const used = [...new Set(stripes.map((s) => s.color))].filter((c) => c !== answer.color);
    const unused = COLORS.filter((c) => c !== answer.color && !used.includes(c));
    distractors = [...rng.shuffle(used), ...rng.shuffle(unused)].map((color) => ({ color, wide: false }));
  }
  const choices = withAnswer(rng, answer, distractors, sameStripe).slice(0, 3);
  if (!choices.some((c) => sameStripe(c, answer))) choices[0] = answer;
  return { mode, stripes, missing, choices: rng.shuffle(choices) };
}

function lcm(a: number, b: number): number {
  const g = (x: number, y: number): number => (y ? g(y, x % y) : x);
  return (a * b) / g(a, b);
}

/**
 * Independent check for repeating patterns: every period that fits all the
 * visible stripes must predict the same missing stripe (so the answer is not ambiguous).
 */
export function predictRepeating(stripes: Stripe[], missing: number): Stripe | null {
  let prediction: Stripe | null = null;
  for (let p = 1; p <= Math.floor(stripes.length / 2); p++) {
    let fits = true;
    for (let i = 0; i < stripes.length && fits; i++) {
      if (i === missing) continue;
      for (let j = i % p; j < stripes.length; j += p) {
        if (j !== missing && !sameStripe(stripes[i]!, stripes[j]!)) fits = false;
      }
    }
    if (!fits) continue;
    const ref = stripes.findIndex((_, i) => i !== missing && i % p === missing % p);
    if (ref < 0) continue;
    if (prediction && !sameStripe(prediction, stripes[ref]!)) return null;
    prediction = stripes[ref]!;
  }
  return prediction;
}
