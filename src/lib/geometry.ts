import type { Rng } from './rng';

export interface Pt {
  x: number;
  y: number;
}

export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * A wandering path of `n` points inside [lo, hi]², each at least `minDist`
 * from all others. Falls back to a jittered grid so it always succeeds.
 */
export function wanderPath(rng: Rng, n: number, minDist: number, lo = 0.1, hi = 0.9): Pt[] {
  for (let attempt = 0; attempt < 60; attempt++) {
    const pts: Pt[] = [{ x: rng.int(15, 85) / 100, y: rng.int(15, 85) / 100 }];
    let ok = true;
    while (pts.length < n && ok) {
      ok = false;
      const prev = pts[pts.length - 1]!;
      for (let t = 0; t < 40; t++) {
        const ang = rng.next() * Math.PI * 2;
        const r = minDist * (1 + rng.next() * 0.7);
        const p = { x: prev.x + Math.cos(ang) * r, y: prev.y + Math.sin(ang) * r };
        if (p.x < lo || p.x > hi || p.y < lo || p.y > hi) continue;
        if (pts.some((q) => dist(p, q) < minDist)) continue;
        pts.push({ x: round(p.x), y: round(p.y) });
        ok = true;
        break;
      }
    }
    if (pts.length === n) return pts;
  }
  return jitterGrid(rng, n, lo, hi);
}

/** Add `extra` points that keep `minDist` from all existing ones (best effort, grid fallback). */
export function addScattered(rng: Rng, existing: Pt[], extra: number, minDist: number, lo = 0.1, hi = 0.9): Pt[] {
  const out: Pt[] = [];
  for (let t = 0; t < 400 && out.length < extra; t++) {
    const p = { x: round(lo + rng.next() * (hi - lo)), y: round(lo + rng.next() * (hi - lo)) };
    if ([...existing, ...out].some((q) => dist(p, q) < minDist)) continue;
    out.push(p);
  }
  return out;
}

function jitterGrid(rng: Rng, n: number, lo: number, hi: number): Pt[] {
  const cols = Math.ceil(Math.sqrt(n));
  const cell = (hi - lo) / cols;
  const cells = rng.shuffle(Array.from({ length: cols * cols }, (_, i) => i)).slice(0, n);
  return cells.map((i) => ({
    x: round(lo + cell * ((i % cols) + 0.5)),
    y: round(lo + cell * (Math.floor(i / cols) + 0.5)),
  }));
}

const round = (v: number) => Math.round(v * 1000) / 1000;
