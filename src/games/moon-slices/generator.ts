import { createRng, type Level } from '~/lib/rng';

export interface Frac {
  n: number;
  d: number;
}

export type MoonChoice =
  | { kind: 'word'; word: 'whole' | 'half' | 'quarter' }
  | { kind: 'frac'; frac: Frac }
  | { kind: 'side'; side: 'left' | 'same' | 'right' };

export interface MoonPuzzle {
  mode: 'name' | 'fraction' | 'compare' | 'equivalent';
  moons: Frac[];
  choices: MoonChoice[];
  answer: number;
}

export const value = (f: Frac) => f.n / f.d;
export const sameValue = (a: Frac, b: Frac) => a.n * b.d === b.n * a.d;

const WORD_FRAC: Record<'whole' | 'half' | 'quarter', Frac> = {
  whole: { n: 1, d: 1 },
  half: { n: 1, d: 2 },
  quarter: { n: 1, d: 4 },
};

/** Is this choice right for the puzzle? Used by the game and by the tests. */
export function isCorrect(p: MoonPuzzle, c: MoonChoice): boolean {
  const [a, b] = p.moons as [Frac, Frac | undefined];
  if (c.kind === 'word') return sameValue(WORD_FRAC[c.word], a);
  if (c.kind === 'frac') return p.mode === 'equivalent' ? sameValue(c.frac, a) && c.frac.d !== a.d : c.frac.n === a.n && c.frac.d === a.d;
  if (!b) return false;
  const cmp = Math.sign(value(a) - value(b));
  return (c.side === 'left' && cmp > 0) || (c.side === 'right' && cmp < 0) || (c.side === 'same' && cmp === 0);
}

export function generate(level: Level, seed: number): MoonPuzzle {
  const rng = createRng(seed);
  let mode: MoonPuzzle['mode'];
  let moons: Frac[];
  let choices: MoonChoice[];

  if (level === 1) {
    mode = 'name';
    const word = rng.pick(['whole', 'half', 'quarter'] as const);
    // Draw quarters as 1 of 4 slices, halves sometimes as 2 of 4, so the picture varies.
    const d = word === 'whole' ? rng.pick([1, 2, 4]) : word === 'half' ? rng.pick([2, 4]) : 4;
    moons = [{ n: (WORD_FRAC[word].n * d) / WORD_FRAC[word].d, d }];
    choices = rng.shuffle(['whole', 'half', 'quarter'] as const).map((w) => ({ kind: 'word', word: w }) as MoonChoice);
  } else if (level === 2) {
    mode = 'fraction';
    const pool: Frac[] = [
      { n: 1, d: 2 }, { n: 1, d: 3 }, { n: 2, d: 3 }, { n: 1, d: 4 }, { n: 3, d: 4 },
    ];
    const target = rng.pick(pool);
    moons = [target];
    const others = rng.shuffle(pool.filter((f) => !sameValue(f, target))).slice(0, 2);
    choices = rng.shuffle([target, ...others]).map((frac) => ({ kind: 'frac', frac }) as MoonChoice);
  } else if (rng.chance(0.5)) {
    mode = 'compare';
    const d1 = rng.int(2, 8);
    const d2 = rng.int(2, 8);
    const a = { n: rng.int(1, d1 - 1), d: d1 };
    let b = { n: rng.int(1, d2 - 1), d: d2 };
    if (rng.chance(0.25)) {
      // An equal pair, drawn with different slices.
      const k = rng.int(2, 3);
      b = a.d * k <= 12 ? { n: a.n * k, d: a.d * k } : b;
    }
    moons = [a, b];
    choices = (['left', 'same', 'right'] as const).map((side) => ({ kind: 'side', side }) as MoonChoice);
  } else {
    mode = 'equivalent';
    const base = rng.pick<Frac>([{ n: 1, d: 2 }, { n: 1, d: 3 }, { n: 2, d: 3 }, { n: 1, d: 4 }, { n: 3, d: 4 }, { n: 2, d: 5 }]);
    const k = rng.int(2, Math.floor(12 / base.d));
    const answer = { n: base.n * k, d: base.d * k };
    moons = [base];
    const wrong: Frac[] = [];
    for (const f of rng.shuffle<Frac>([
      { n: answer.n + 1, d: answer.d },
      { n: answer.n - 1, d: answer.d },
      { n: base.n * k, d: base.d * k + 1 },
      { n: base.n + k, d: base.d + k },
      { n: base.n * k + 1, d: base.d * k + 2 },
    ])) {
      if (f.n > 0 && f.n < f.d && !sameValue(f, base) && !wrong.some((w) => w.n === f.n && w.d === f.d)) wrong.push(f);
      if (wrong.length === 2) break;
    }
    choices = rng.shuffle([answer, ...wrong]).map((frac) => ({ kind: 'frac', frac }) as MoonChoice);
  }
  const p: MoonPuzzle = { mode, moons, choices, answer: 0 };
  p.answer = choices.findIndex((c) => isCorrect(p, c));
  return p;
}
