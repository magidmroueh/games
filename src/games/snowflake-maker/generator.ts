/**
 * Snowflake maker is free play: no puzzles, no right answer.
 * These pure helpers do the symmetry and keep the saved gallery small.
 */
export type Pt = [number, number];
export type Stroke = Pt[];

export const GALLERY_MAX = 12;
export const MIN_STEP = 0.015;

/** The 12 copies of a point: 6 rotations of 60°, each also mirrored, like a real snowflake. */
export function symmetries([x, y]: Pt): Pt[] {
  const out: Pt[] = [];
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    const c = Math.cos(a);
    const s = Math.sin(a);
    out.push([round(x * c - y * s), round(x * s + y * c)]);
    out.push([round(-x * c - y * s), round(-x * s + y * c)]);
  }
  return out;
}

/** Add a point to a stroke only if it moved far enough (keeps saved flakes small). */
export function addPoint(stroke: Stroke, p: Pt): Stroke {
  const last = stroke[stroke.length - 1];
  const clamped = clampToDisc(p);
  if (last && Math.hypot(clamped[0] - last[0], clamped[1] - last[1]) < MIN_STEP) return stroke;
  return [...stroke, clamped];
}

export function clampToDisc([x, y]: Pt): Pt {
  const r = Math.hypot(x, y);
  return r <= 1 ? [round(x), round(y)] : [round(x / r), round(y / r)];
}

export interface SavedFlake {
  id: number;
  strokes: Stroke[];
}

/** Newest first; never more than GALLERY_MAX (the oldest drifts away). */
export function addToGallery(gallery: SavedFlake[], strokes: Stroke[], id: number): SavedFlake[] {
  if (!strokes.some((s) => s.length > 0)) return gallery;
  return [{ id, strokes }, ...gallery].slice(0, GALLERY_MAX);
}

const isPt = (p: unknown): p is Pt =>
  Array.isArray(p) && p.length === 2 && p.every((v) => typeof v === 'number' && Number.isFinite(v));

/** Saved snowflakes as read from storage: anything malformed is dropped, never crashes the page. */
export function cleanGallery(raw: unknown): SavedFlake[] {
  if (!Array.isArray(raw)) return [];
  const out: SavedFlake[] = [];
  for (const f of raw) {
    if (!f || typeof f !== 'object' || !Array.isArray((f as SavedFlake).strokes)) continue;
    const { id, strokes } = f as SavedFlake;
    const clean = strokes.filter((s): s is Stroke => Array.isArray(s) && s.length > 0 && s.every(isPt));
    if (!clean.length || out.some((o) => o.id === id)) continue;
    out.push({ id: typeof id === 'number' && Number.isFinite(id) ? id : out.length, strokes: clean });
  }
  return out.slice(0, GALLERY_MAX);
}

const round = (v: number) => Math.round(v * 1000) / 1000;
