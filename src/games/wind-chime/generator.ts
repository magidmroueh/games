import { createRng, type Level } from '~/lib/rng';

/** Weights hang at whole distances 1–4 from the centre. Level means weight × distance is equal on both sides. */
export interface Hung {
  side: -1 | 1;
  d: number;
  w: number;
}
export type Kind = 'weight' | 'mark';
export interface ChimePuzzle {
  kind: Kind;
  /** Weights already hanging (left side). */
  fixed: Hung[];
  /** Weights in the tray (each can hang once). */
  tray: number[];
  /** Right-side marks a weight may go on. */
  open: number[];
  /** The one placement that balances. */
  answer: { tray: number; d: number };
}
export interface Placement {
  tray: number;
  d: number;
}
export type ChimeState = { placed: Placement | null };
export type ChimeMove = { kind: 'remove' } | { kind: 'place'; tray: number; d: number };

export const torque = (hung: Hung[], side: -1 | 1) => hung.filter((h) => h.side === side).reduce((s, h) => s + h.w * h.d, 0);

export function hanging(p: ChimePuzzle, s: ChimeState): Hung[] {
  return s.placed ? [...p.fixed, { side: 1, d: s.placed.d, w: p.tray[s.placed.tray]! }] : p.fixed;
}

/** Right minus left: positive tips right. */
export const imbalance = (p: ChimePuzzle, s: ChimeState) => {
  const h = hanging(p, s);
  return torque(h, 1) - torque(h, -1);
};

export const isSolved = (p: ChimePuzzle, s: ChimeState) => s.placed !== null && imbalance(p, s) === 0;

export function nextSafeMove(p: ChimePuzzle, s: ChimeState): ChimeMove | null {
  if (isSolved(p, s)) return null;
  if (s.placed) return { kind: 'remove' };
  return { kind: 'place', ...p.answer };
}

/** Every placement the child could try, and which of them balance. */
export const options = (p: ChimePuzzle) => p.tray.flatMap((_, tray) => p.open.map((d) => ({ tray, d })));

export function generate(level: Level, seed: number): ChimePuzzle {
  const rng = createRng(seed);
  for (;;) {
    let fixed: Hung[];
    if (level === 3) {
      const [d1, d2] = rng.shuffle([1, 2, 3, 4]).slice(0, 2) as [number, number];
      fixed = [{ side: -1, d: d1, w: rng.int(1, 5) }, { side: -1, d: d2, w: rng.int(1, 5) }];
    } else fixed = [{ side: -1, d: rng.int(1, 4), w: rng.int(level === 1 ? 1 : 2, level === 1 ? 6 : 6) }];
    const T = torque(fixed, -1);
    const kind: Kind = level === 1 ? 'weight' : rng.chance(0.5) ? 'weight' : 'mark';
    if (kind === 'weight') {
      // One open mark; three weights in the tray, one of them right.
      const ds = level === 1 ? [fixed[0]!.d] : [1, 2, 3, 4].filter((x) => (level === 3 || x !== fixed[0]!.d) && T % x === 0);
      if (!ds.length) continue;
      const d = rng.pick(ds);
      const w = T / d;
      if (w < 1 || w > 9) continue;
      const others = rng.shuffle([w - 2, w - 1, w + 1, w + 2, w + 3].filter((x) => x >= 1 && x <= 9)).slice(0, 2);
      const tray = rng.shuffle([w, ...others]);
      return { kind, fixed, tray, open: [d], answer: { tray: tray.indexOf(w), d } };
    }
    // One weight in the tray; it can go on any right mark, one of which balances.
    const ds = [1, 2, 3, 4].filter((x) => T % x === 0 && T / x <= 9 && (level === 3 || x !== fixed[0]!.d));
    if (!ds.length) continue;
    const d = rng.pick(ds);
    const w = T / d;
    return { kind, fixed, tray: [w], open: [1, 2, 3, 4], answer: { tray: 0, d } };
  }
}
