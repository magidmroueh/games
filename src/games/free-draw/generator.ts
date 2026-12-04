/** Free draw has no puzzles. These pure helpers keep drawings small and the gallery tidy. */
export const COLOURS = ['#3a82cc', '#e0605a', '#f2a93e', '#4ab270', '#9a73c8', '#4d4940'] as const;
export type DrawColour = (typeof COLOURS)[number];
export const WIDTHS = [6, 16] as const;

export interface DrawStroke {
  colour: DrawColour;
  width: number;
  /** Flat list x0,y0,x1,y1… in a 400×300 space. */
  pts: number[];
}

export interface SavedDrawing {
  id: number;
  strokes: DrawStroke[];
  /** Paper height in drawing units (width is always W). Older saves default to H. */
  h?: number;
}

export const W = 400;
export const H = 300;
export const GALLERY_MAX = 12;
const MIN_STEP = 3;

export function addPoint(s: DrawStroke, x: number, y: number, maxH: number = H): DrawStroke {
  const cx = Math.round(Math.max(0, Math.min(W, x)));
  const cy = Math.round(Math.max(0, Math.min(maxH, y)));
  const n = s.pts.length;
  if (n >= 2 && Math.hypot(cx - s.pts[n - 2]!, cy - s.pts[n - 1]!) < MIN_STEP) return s;
  return { ...s, pts: [...s.pts, cx, cy] };
}

export function addToGallery(gallery: SavedDrawing[], strokes: DrawStroke[], id: number, h: number = H): SavedDrawing[] {
  if (!strokes.some((s) => s.pts.length > 0)) return gallery;
  return [{ id, strokes, h }, ...gallery].slice(0, GALLERY_MAX);
}
