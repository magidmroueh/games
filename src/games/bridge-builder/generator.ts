import { createRng, type Level } from '~/lib/rng';

/**
 * A bridge is a graph of joints and beams hanging under a straight road (the deck).
 * Row 0 is the deck: joints at x = 0..n, and the two ends sit on the cliffs.
 * Row r below it has joints at x = r/2 + k (k = 0..n−r), so any three
 * neighbouring joints make an equal-sided triangle.
 */
export interface Joint {
  x: number;
  row: number;
}
export interface Beam {
  a: number;
  b: number;
  /** A piece of the road (between two neighbouring deck joints). */
  deck: boolean;
}
export interface Truss {
  n: number;
  rows: number;
  joints: Joint[];
  beams: Beam[];
}

export function makeTruss(n: number, rows: number): Truss {
  const joints: Joint[] = [];
  const at = new Map<string, number>();
  for (let r = 0; r <= rows; r++)
    for (let k = 0; k <= n - r; k++) {
      at.set(`${r},${k}`, joints.length);
      joints.push({ x: r / 2 + k, row: r });
    }
  const beams: Beam[] = [];
  for (let r = 0; r <= rows; r++)
    for (let k = 0; k <= n - r; k++) {
      const j = at.get(`${r},${k}`)!;
      const right = at.get(`${r},${k + 1}`);
      if (right !== undefined) beams.push({ a: j, b: right, deck: r === 0 });
      if (r < rows)
        for (const d of [k - 1, k]) {
          const below = at.get(`${r + 1},${d}`);
          if (below !== undefined) beams.push({ a: j, b: below, deck: false });
        }
    }
  return { n, rows, joints, beams };
}

/** Every triangle of built beams, as three joint indexes. */
export function triangles(t: Truss, built: ReadonlySet<number>): [number, number, number][] {
  const adj = t.joints.map(() => new Set<number>());
  for (const i of built) {
    const b = t.beams[i]!;
    adj[b.a]!.add(b.b);
    adj[b.b]!.add(b.a);
  }
  const out: [number, number, number][] = [];
  for (let a = 0; a < t.joints.length; a++)
    for (const b of adj[a]!)
      if (b > a) for (const c of adj[b]!) if (c > b && adj[a]!.has(c)) out.push([a, b, c]);
  return out;
}

export interface Check {
  holds: boolean;
  deckComplete: boolean;
  /** Joints that still need a triangle (deck joints; for a heavy cart also the row below). */
  weak: number[];
}

/**
 * The rule. The bridge holds if the deck is complete and every deck joint is part of a
 * triangle. A heavier cart (load 2) also needs a second row: every joint of row 1 must be
 * part of a triangle that reaches down to row 2. In general, for each row k < load, every
 * joint in row k must be part of a triangle that has a joint in row k + 1.
 */
export function check(t: Truss, built: ReadonlySet<number>, load: number): Check {
  const deckComplete = t.beams.every((b, i) => !b.deck || built.has(i));
  const supported = t.joints.map(() => new Set<number>()); // rows reached by each joint's triangles
  for (const tri of triangles(t, built)) {
    const rows = tri.map((j) => t.joints[j]!.row);
    for (const j of tri) {
      const r = t.joints[j]!.row;
      if (rows.includes(r + 1)) supported[j]!.add(r + 1);
    }
  }
  const weak: number[] = [];
  t.joints.forEach((j, i) => {
    if (j.row < load && !supported[i]!.has(j.row + 1)) weak.push(i);
  });
  return { holds: deckComplete && weak.length === 0, deckComplete, weak };
}

export const holds = (t: Truss, built: ReadonlySet<number>, load: number) => check(t, built, load).holds;

export interface BridgePuzzle {
  truss: Truss;
  /** 1 = a light cart, 2 = a heavy cart that needs a second row of triangles. */
  load: number;
  /** Beams already built. */
  fixed: number[];
  /** Empty places where a beam can go. */
  slots: number[];
  /** How many beams wait in the pile. */
  tray: number;
  /** The fewest beams that make the bridge hold. */
  need: number;
}

const union = (a: Iterable<number>, b: Iterable<number>) => new Set([...a, ...b]);

/** Every way to fill `count` of the slots (or any count when omitted), and whether the bridge then holds. */
export function fillings(p: Pick<BridgePuzzle, 'truss' | 'load' | 'fixed' | 'slots'>, count?: number) {
  const out: { pick: number[]; holds: boolean }[] = [];
  for (let mask = 0; mask < 1 << p.slots.length; mask++) {
    const pick = p.slots.filter((_, i) => mask & (1 << i));
    if (count === undefined || pick.length === count) out.push({ pick, holds: holds(p.truss, union(p.fixed, pick), p.load) });
  }
  return out;
}

/** The fewest slots to fill so the bridge holds (Infinity if it can't). Brute force: slots are few. */
export function fewestBeams(p: Pick<BridgePuzzle, 'truss' | 'load' | 'fixed' | 'slots'>): number {
  return Math.min(...fillings(p).filter((f) => f.holds).map((f) => f.pick.length));
}

const SPEC: Record<Level, { n: number; load: number; missing: number; decoys: number; spare: number }> = {
  1: { n: 3, load: 1, missing: 1, decoys: 0, spare: 0 },
  2: { n: 4, load: 1, missing: 3, decoys: 3, spare: 2 },
  3: { n: 4, load: 2, missing: 4, decoys: 4, spare: 0 },
};

export function generate(level: Level, seed: number): BridgePuzzle {
  const rng = createRng(seed);
  const spec = SPEC[level];
  const truss = makeTruss(spec.n, spec.load);
  const all = truss.beams.map((_, i) => i);
  for (;;) {
    // A random, nearly minimal bridge that holds: take beams away while it still holds.
    const solution = new Set(all);
    for (const i of rng.shuffle(all)) {
      solution.delete(i);
      if (!holds(truss, solution, spec.load) || rng.chance(0.1)) solution.add(i);
    }
    const missing = rng.shuffle([...solution]).slice(0, spec.missing);
    const decoys = rng.shuffle(all.filter((i) => !solution.has(i))).slice(0, spec.decoys);
    if (decoys.length < spec.decoys) continue;
    const fixed = [...solution].filter((i) => !missing.includes(i)).sort((a, b) => a - b);
    const slots = [...missing, ...decoys].sort((a, b) => a - b);
    const need = fewestBeams({ truss, load: spec.load, fixed, slots });
    if (need !== spec.missing) continue;
    const p: BridgePuzzle = { truss, load: spec.load, fixed, slots, tray: need + spec.spare, need };
    // With a limited pile, where the beams go must matter.
    if (level === 3 && fillings(p, need).every((f) => f.holds)) continue;
    return p;
  }
}
