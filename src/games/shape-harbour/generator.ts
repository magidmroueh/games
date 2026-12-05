import { createRng, type Level } from '~/lib/rng';

export type Pt = readonly [number, number];
export type Poly = readonly Pt[];
export type Picture = 'boat' | 'house' | 'fish' | 'tree';
export const PICTURES: readonly Picture[] = ['boat', 'house', 'fish', 'tree'];

/** Hand-drawn pictures on a unit grid, as 3, 5 and 7 non-overlapping pieces (L1, L2, L3). */
const P = (...pts: [number, number][]): Poly => pts;
const sq = (x: number, y: number) => P([x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]);

const ART: Record<Picture, [Poly[], Poly[], Poly[]]> = {
  house: [
    [P([0, 2], [2, 0], [4, 2]), P([1, 2], [2, 2], [2, 4], [1, 4]), P([2, 2], [3, 2], [3, 4], [2, 4])],
    [P([0, 2], [2, 0], [2, 2]), P([2, 0], [4, 2], [2, 2]), P([1, 2], [2, 2], [2, 4], [1, 4]), sq(2, 2), sq(2, 3)],
    [P([0, 2], [2, 0], [2, 2]), P([2, 0], [4, 2], [2, 2]), sq(1, 2), sq(2, 2), sq(1, 3), sq(2, 3), P([0, 4], [4, 4], [4, 5], [0, 5])],
  ],
  boat: [
    [P([2, 0], [2, 3], [0, 3]), P([2, 1], [4, 3], [2, 3]), P([0, 3], [5, 3], [4, 4], [1, 4])],
    [P([2, 0], [2, 3], [0, 3]), P([2, 1], [4, 3], [2, 3]), P([0, 3], [1, 3], [1, 4]), P([1, 3], [4, 3], [4, 4], [1, 4]), P([4, 3], [5, 3], [4, 4])],
    [P([2, 0], [2, 3], [0, 3]), P([2, 1], [4, 3], [2, 3]), P([0, 3], [1, 3], [1, 4]), sq(1, 3), sq(2, 3), sq(3, 3), P([4, 3], [5, 3], [4, 4])],
  ],
  fish: [
    [P([0, 2], [2, 0], [4, 2]), P([0, 2], [4, 2], [2, 4]), P([4, 2], [6, 1], [6, 3])],
    [P([0, 2], [2, 0], [2, 2]), P([2, 0], [4, 2], [2, 2]), P([0, 2], [2, 2], [2, 4]), P([2, 2], [4, 2], [2, 4]), P([4, 2], [6, 1], [6, 3])],
    [
      P([0, 2], [2, 0], [4, 2]), P([0, 2], [2, 2], [2, 4]), P([2, 2], [4, 2], [2, 4]),
      P([4, 2], [6, 1], [6, 2]), P([4, 2], [6, 2], [6, 3]), P([2, 4], [3, 3], [3, 4]), P([2, 0], [3, 0], [3, 1]),
    ],
  ],
  tree: [
    [P([1, 2], [2, 0], [3, 2]), P([0, 4], [1, 2], [3, 2], [4, 4]), P([1.5, 4], [2.5, 4], [2.5, 5.5], [1.5, 5.5])],
    [P([1, 2], [2, 0], [3, 2]), P([0, 4], [1, 2], [1, 4]), P([1, 2], [3, 2], [3, 4], [1, 4]), P([3, 2], [4, 4], [3, 4]), P([1.5, 4], [2.5, 4], [2.5, 5.5], [1.5, 5.5])],
    [
      P([1, 2], [2, 0], [2, 2]), P([2, 0], [3, 2], [2, 2]), P([0, 4], [1, 2], [1, 4]), P([1, 2], [3, 2], [3, 4], [1, 4]),
      P([3, 2], [4, 4], [3, 4]), P([1.5, 4], [2.5, 4], [2.5, 5], [1.5, 5]), P([1.5, 5], [2.5, 5], [2.5, 6], [1.5, 6]),
    ],
  ],
};

export interface Piece {
  /** Where it belongs on the picture. */
  slot: Poly;
  /** How far it is turned in the tray, in degrees (clockwise on screen). */
  trayRot: number;
}

export interface HarbourPuzzle {
  picture: Picture;
  pieces: Piece[];
  /** Tray order (indexes into pieces). */
  tray: number[];
  /** Rotation per tap: 0 (no turning), 90 or 45. */
  step: 0 | 45 | 90;
  /** Show every piece's outline (L1) or only the outer outline. */
  pieceOutlines: boolean;
  /** L3: index of the piece that covers the most space (always unique). */
  largest: number | null;
}

export function area(p: Poly): number {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i]!;
    const [x2, y2] = p[(i + 1) % p.length]!;
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) / 2;
}

export function centroid(p: Poly): Pt {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i]!;
    const [x2, y2] = p[(i + 1) % p.length]!;
    const f = x1 * y2 - x2 * y1;
    a += f;
    cx += (x1 + x2) * f;
    cy += (y1 + y2) * f;
  }
  return [cx / (3 * a), cy / (3 * a)];
}

/** Rotate a polygon about its centroid and place that centroid at `at`. */
export function placed(p: Poly, deg: number, at: Pt = centroid(p)): Poly {
  const [cx, cy] = centroid(p);
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r), s = Math.sin(r);
  return p.map(([x, y]) => [at[0] + (x - cx) * c - (y - cy) * s, at[1] + (x - cx) * s + (y - cy) * c] as const);
}

const key = (p: Poly) =>
  p.map(([x, y]) => `${Math.round(x * 1000) / 1000 + 0},${Math.round(y * 1000) / 1000 + 0}`).sort().join(' ');

/** Does piece i, turned by `rot` in total, have exactly the shape and direction of slot j? */
export function fits(p: HarbourPuzzle, i: number, rot: number, j: number): boolean {
  const origin: Pt = [0, 0];
  return key(placed(p.pieces[i]!.slot, rot, origin)) === key(placed(p.pieces[j]!.slot, 0, origin));
}

export function contains(p: Poly, [x, y]: Pt): boolean {
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i]!;
    const [xj, yj] = p[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** The free slot a dropped piece should go to: the one under the point, else the nearest within one unit. */
export function slotFor(p: HarbourPuzzle, i: number, rot: number, at: Pt, filled: readonly boolean[]): number | null {
  const ok = p.pieces.map((_, j) => !filled[j] && fits(p, i, rot, j));
  const under = p.pieces.findIndex((s, j) => ok[j] && contains(s.slot, at));
  if (under >= 0) return under;
  let best: number | null = null;
  let bd = 1;
  p.pieces.forEach((s, j) => {
    if (!ok[j]) return;
    const [cx, cy] = centroid(s.slot);
    const d = Math.hypot(cx - at[0], cy - at[1]);
    if (d <= bd) [best, bd] = [j, d];
  });
  return best;
}

export const norm = (deg: number) => ((deg % 360) + 360) % 360;

export function bounds(pieces: readonly Piece[]) {
  const pts = pieces.flatMap((q) => q.slot);
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) };
}

export function generate(level: Level, seed: number): HarbourPuzzle {
  const rng = createRng(seed);
  const picture = rng.pick(PICTURES);
  const slots = ART[picture][level - 1]!;
  const step = level === 1 ? 0 : level === 2 ? 90 : 45;
  for (;;) {
    const pieces = slots.map((slot) => ({ slot, trayRot: step === 0 ? 0 : rng.int(0, 360 / step - 1) * step }));
    const base: HarbourPuzzle = { picture, pieces, tray: rng.shuffle(slots.map((_, i) => i)), step, pieceOutlines: level === 1, largest: null };
    // With turning, at least two pieces should start the wrong way round.
    if (step && pieces.filter((_, i) => !fits(base, i, pieces[i]!.trayRot, i)).length < 2) continue;
    if (level === 3) {
      const areas = slots.map(area);
      const max = Math.max(...areas);
      base.largest = areas.indexOf(max);
    }
    return base;
  }
}

export { ART };
