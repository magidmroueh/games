import { createRng, type Level } from '~/lib/rng';

export const W = 300;
export const FLOOR = 410;
export const RAMP_HALF = 60;
export const BUCKET_W = 60;
export const START_Y = 62;

/** Angle sets (degrees; positive = right end lower). Each ramp has 3 or 4. */
const SETS: readonly (readonly number[])[] = [
  [-50, -20, 20, 50],
  [-45, -15, 30],
  [-30, 15, 45],
];

export interface Ramp {
  cx: number;
  cy: number;
  angles: readonly number[];
  /** Index into angles the ramp starts at. */
  start: number;
}
export interface RainPuzzle {
  dropX: number;
  ramps: Ramp[];
  bucketX: number;
  /** L3: an open gap in the ground the drop must be carried across. */
  gap: { from: number; to: number } | null;
}
export type Landing = 'bucket' | 'gap' | 'ground';
export interface Run {
  points: [number, number][];
  landing: Landing;
  /** Ramps the drop rolled along, in order. */
  touched: number[];
}

const rad = (d: number) => (d * Math.PI) / 180;

export function ends(r: Ramp, deg: number): [[number, number], [number, number]] {
  const dx = RAMP_HALF * Math.cos(rad(deg)), dy = RAMP_HALF * Math.sin(rad(deg));
  return [
    [r.cx - dx, r.cy - dy],
    [r.cx + dx, r.cy + dy],
  ];
}

/** Fall straight down, roll down any ramp met, fall again from its low end. Pure. */
export function run(p: RainPuzzle, tilt: readonly number[]): Run {
  let x = p.dropX, y = START_Y;
  const points: [number, number][] = [[x, y]];
  const touched: number[] = [];
  let last = -1;
  for (let guard = 0; guard < 10; guard++) {
    let best: { i: number; y: number } | null = null;
    p.ramps.forEach((r, i) => {
      if (i === last) return;
      const deg = r.angles[tilt[i]!]!;
      const [a, b] = ends(r, deg);
      if (x <= Math.min(a[0], b[0]) || x >= Math.max(a[0], b[0])) return;
      const sy = r.cy + (x - r.cx) * Math.tan(rad(deg));
      if (sy > y && (!best || sy < best.y)) best = { i, y: sy };
    });
    if (!best) break;
    const { i, y: sy } = best as { i: number; y: number };
    points.push([x, sy]);
    const [a, b] = ends(p.ramps[i]!, p.ramps[i]!.angles[tilt[i]!]!);
    const low = a[1] > b[1] ? a : b;
    points.push(low);
    [x, y] = low;
    touched.push(i);
    last = i;
  }
  points.push([x, FLOOR]);
  const inBucket = Math.abs(x - p.bucketX) < BUCKET_W / 2 - 6;
  const inGap = !!p.gap && x > p.gap.from && x < p.gap.to;
  return { points, landing: inBucket ? 'bucket' : inGap ? 'gap' : 'ground', touched };
}

export function allTilts(p: RainPuzzle): number[][] {
  let out: number[][] = [[]];
  for (const r of p.ramps) out = out.flatMap((s) => r.angles.map((_, k) => [...s, k]));
  return out;
}

export const solves = (p: RainPuzzle, tilt: readonly number[]) => run(p, tilt).landing === 'bucket';

export function generate(level: Level, seed: number): RainPuzzle {
  const rng = createRng(seed);
  const heights = level === 1 ? [200] : level === 2 ? [150, 280] : [125, 225, 325];
  for (;;) {
    const dropX = rng.int(60, W - 60);
    let x = dropX;
    const ramps: Ramp[] = [];
    let ok = true;
    for (const cy of heights) {
      const angles = rng.pick(SETS);
      const k = rng.int(0, angles.length - 1);
      const deg = angles[k]!;
      const span = RAMP_HALF * Math.cos(rad(deg));
      const cx = x + rng.int(-Math.floor(span) + 12, Math.floor(span) - 12) * (rng.chance(0.5) ? 1 : -1) * 0.8;
      if (cx < RAMP_HALF * 0.6 || cx > W - RAMP_HALF * 0.6) ok = false;
      ramps.push({ cx: Math.round(cx), cy, angles, start: 0 });
      const [a, b] = ends(ramps[ramps.length - 1]!, deg);
      x = (a[1] > b[1] ? a : b)[0];
    }
    if (!ok || x < BUCKET_W / 2 + 4 || x > W - BUCKET_W / 2 - 4) continue;
    const bucketX = Math.round(x);
    // Without the ramps the drop must miss.
    if (Math.abs(dropX - bucketX) < BUCKET_W) continue;
    const lo = Math.min(dropX, bucketX), hi = Math.max(dropX, bucketX);
    const gap = level === 3 ? { from: lo + (dropX < bucketX ? -24 : BUCKET_W / 2 + 6), to: hi - (dropX < bucketX ? BUCKET_W / 2 + 6 : -24) } : null;
    if (gap && gap.to - gap.from < 40) continue;
    const p: RainPuzzle = { dropX, ramps, bucketX, gap };
    const winners = allTilts(p).filter((t) => solves(p, t));
    // Every way to win must use every ramp, so each one matters.
    if (!winners.length || winners.some((t) => run(p, t).touched.length !== ramps.length)) continue;
    // Start at a tilt that misses.
    const start = allTilts(p).filter((t) => !solves(p, t));
    const s = rng.pick(start);
    return { ...p, ramps: ramps.map((r, i) => ({ ...r, start: s[i]! })) };
  }
}
