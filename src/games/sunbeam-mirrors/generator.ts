import { createRng, type Level } from '~/lib/rng';

export const COLS = 5;
export const ROWS = 6;

/** Mirror state 0–3 is its angle in 45° steps: 0 —, 1 /, 2 |, 3 \ (on screen, y down). */
export type MirrorState = 0 | 1 | 2 | 3;
export interface Cell {
  r: number;
  c: number;
}
export interface Mirror extends Cell {
  state: MirrorState;
}
export interface SunPuzzle {
  /** The sun sits left of the grid and shines east along this row. */
  sunRow: number;
  mirrors: Mirror[];
  walls: Cell[];
  flowers: Cell[];
  prism: Cell | null;
}

export type Dir = readonly [number, number];
export type BeamColour = 'sun' | 'warm' | 'cool';
export interface Beam {
  colour: BeamColour;
  /** Points in cell units: (col + 0.5, row + 0.5) is a cell centre. */
  points: [number, number][];
}
export interface Trace {
  beams: Beam[];
  lit: boolean[];
}

const same = (a: Cell, b: Cell) => a.r === b.r && a.c === b.c;

export function reflect(d: Dir, state: MirrorState): Dir {
  const [x, y] = reflectRaw(d, state);
  return [x + 0, y + 0]; // no -0
}

function reflectRaw([dx, dy]: Dir, state: MirrorState): Dir {
  if (state === 1) return [-dy, -dx]; // '/'
  if (state === 3) return [dy, dx]; // '\'
  if (state === 0) return dy !== 0 ? [dx, -dy] : [dx, dy]; // '—' bounces vertical light back
  return dx !== 0 ? [-dx, dy] : [dx, dy]; // '|' bounces sideways light back
}

/** Follow the light from the sun, cell by cell. Pure and deterministic. */
export function trace(p: SunPuzzle, states: readonly MirrorState[] = p.mirrors.map((m) => m.state)): Trace {
  const lit = p.flowers.map(() => false);
  const beams: Beam[] = [];
  const seen = new Set<string>();
  const queue: { at: Cell; dir: Dir; colour: BeamColour; from: [number, number] }[] = [
    { at: { r: p.sunRow, c: 0 }, dir: [1, 0], colour: 'sun', from: [-0.2, p.sunRow + 0.5] },
  ];
  while (queue.length) {
    const b = queue.shift()!;
    const points: [number, number][] = [b.from];
    let { r, c } = b.at;
    let dir = b.dir;
    for (let steps = 0; steps < 80; steps++) {
      const centre: [number, number] = [c + 0.5, r + 0.5];
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) {
        points.push([c + 0.5 - dir[0] * 0.5, r + 0.5 - dir[1] * 0.5]);
        break;
      }
      const k = `${r},${c},${dir[0]},${dir[1]}`;
      if (seen.has(k)) {
        points.push(centre);
        break;
      }
      seen.add(k);
      if (p.walls.some((w) => same(w, { r, c }))) {
        points.push([centre[0] - dir[0] * 0.5, centre[1] - dir[1] * 0.5]);
        break;
      }
      const fi = p.flowers.findIndex((f) => same(f, { r, c }));
      if (fi >= 0) {
        lit[fi] = true;
        points.push(centre);
        break;
      }
      if (p.prism && same(p.prism, { r, c })) {
        points.push(centre);
        const left: Dir = [dir[1], -dir[0]];
        const right: Dir = [-dir[1], dir[0]];
        queue.push({ at: { r: r + left[1], c: c + left[0] }, dir: left, colour: 'warm', from: centre });
        queue.push({ at: { r: r + right[1], c: c + right[0] }, dir: right, colour: 'cool', from: centre });
        break;
      }
      const mi = p.mirrors.findIndex((m) => same(m, { r, c }));
      if (mi >= 0) {
        const nd = reflect(dir, states[mi]!);
        if (nd[0] !== dir[0] || nd[1] !== dir[1]) points.push(centre);
        dir = nd;
      }
      r += dir[1];
      c += dir[0];
    }
    beams.push({ colour: b.colour, points });
  }
  return { beams, lit };
}

export const allLit = (t: Trace) => t.lit.every(Boolean);

/** Every combination of mirror states (4^n, n ≤ 3), as a list. */
export function allStates(n: number): MirrorState[][] {
  let out: MirrorState[][] = [[]];
  for (let i = 0; i < n; i++) out = out.flatMap((s) => ([0, 1, 2, 3] as const).map((v) => [...s, v]));
  return out;
}

export function solutions(p: SunPuzzle): MirrorState[][] {
  return allStates(p.mirrors.length).filter((s) => allLit(trace(p, s)));
}

function layout(level: Level, rng: ReturnType<typeof createRng>): Omit<SunPuzzle, 'mirrors'> & { spots: Cell[] } {
  const otherRow = (r: number, lo = 0, hi = ROWS - 1) => rng.pick(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter((x) => x !== r));
  if (level === 1) {
    const r = rng.int(0, ROWS - 1), a = rng.int(1, 3), r2 = otherRow(r);
    return { sunRow: r, spots: [{ r, c: a }], walls: [], flowers: [{ r: r2, c: a }], prism: null };
  }
  if (level === 2) {
    const r = rng.int(0, ROWS - 1), a = rng.int(0, 2), r2 = otherRow(r), c = rng.int(a + 2, COLS - 1);
    return { sunRow: r, spots: [{ r, c: a }, { r: r2, c: a }], walls: [{ r, c: a + 1 }], flowers: [{ r: r2, c }], prism: null };
  }
  // L3: sun → A → B → prism; warm light goes straight to flower 1, cool light via C to flower 2.
  const a = rng.int(0, 2), pc = rng.int(a + 1, 3), fc = rng.int(pc + 1, COLS - 1);
  const r2 = rng.int(1, ROWS - 2), r1 = rng.int(0, r2 - 1), r3 = rng.int(r2 + 1, ROWS - 1);
  const r = otherRow(r2);
  // Flip upside down sometimes, so the warm and cool flowers swap sides.
  const flip = rng.chance(0.5);
  const f = (x: number) => (flip ? ROWS - 1 - x : x);
  return {
    sunRow: f(r),
    spots: [{ r: f(r), c: a }, { r: f(r2), c: a }, { r: f(r3), c: pc }],
    walls: [],
    flowers: [{ r: f(r1), c: pc }, { r: f(r3), c: fc }],
    prism: { r: f(r2), c: pc },
  };
}

export function generate(level: Level, seed: number): SunPuzzle {
  const rng = createRng(seed);
  for (;;) {
    const { spots, ...rest } = layout(level, rng);
    const cells = [...spots, ...rest.walls, ...rest.flowers, ...(rest.prism ? [rest.prism] : [])];
    if (new Set(cells.map((x) => `${x.r},${x.c}`)).size !== cells.length) continue;
    const draft: SunPuzzle = { ...rest, mirrors: spots.map((s) => ({ ...s, state: 0 })) };
    if (!solutions(draft).length) continue;
    // Start every mirror at a random angle that does not already solve it.
    for (let tries = 0; tries < 20; tries++) {
      const start = spots.map(() => rng.int(0, 3) as MirrorState);
      if (!allLit(trace(draft, start))) return { ...rest, mirrors: spots.map((s, i) => ({ ...s, state: start[i]! })) };
    }
  }
}
