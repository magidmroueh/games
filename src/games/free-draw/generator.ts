/** Free draw has no puzzles. These pure helpers keep drawings small and the gallery tidy. */
export const COLOURS = ['#3a82cc', '#e0605a', '#f2a93e', '#4ab270', '#9a73c8', '#4d4940'] as const;
export type DrawColour = (typeof COLOURS)[number];
/** The eraser paints in the paper colour, so undo, saving and the gallery need nothing special. */
export const ERASER = '#fbf7f2' as const;
export type InkColour = DrawColour | typeof ERASER;
/** Eraser lines are wider than brush lines of the same size setting. */
export const eraserWidth = (width: number) => width * 3;
export const WIDTHS = [6, 16] as const;
export const STAMPS = ['star', 'heart', 'flower', 'sun', 'cloud', 'fish'] as const;
export type StampKind = (typeof STAMPS)[number];

export interface DrawStroke {
  colour: InkColour;
  width: number;
  /** Flat list x0,y0,x1,y1… in a 400×300 space. */
  pts: number[];
  /** When set, this mark is a stamp centred on pts[0], pts[1]; width sets its size. */
  stamp?: StampKind;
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

/** A stamp is one tap: a single centred point, kept on the paper. */
export function makeStamp(stamp: StampKind, colour: DrawColour, width: number, x: number, y: number, maxH: number = H): DrawStroke {
  const cx = Math.round(Math.max(0, Math.min(W, x)));
  const cy = Math.round(Math.max(0, Math.min(maxH, y)));
  return { colour, width, pts: [cx, cy], stamp };
}

/** Stamp size in drawing units: the thin brush gives small stamps, the thick brush big ones. */
export const stampScale = (width: number) => (width >= WIDTHS[1] ? 2.4 : 1.5);

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function cleanStroke(raw: unknown): DrawStroke | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Partial<DrawStroke>;
  if (typeof s.colour !== 'string' || !finite(s.width) || !Array.isArray(s.pts)) return null;
  if (s.pts.length % 2 !== 0 || !s.pts.every(finite)) return null;
  if (s.stamp !== undefined && !(STAMPS as readonly unknown[]).includes(s.stamp)) return null;
  const out: DrawStroke = { colour: s.colour as InkColour, width: s.width, pts: s.pts };
  if (s.stamp) out.stamp = s.stamp;
  return out;
}

/** Saved drawings as read from storage: anything malformed is dropped, never crashes the page. */
export function cleanGallery(raw: unknown): SavedDrawing[] {
  if (!Array.isArray(raw)) return [];
  const out: SavedDrawing[] = [];
  for (const d of raw) {
    if (!d || typeof d !== 'object' || !Array.isArray((d as SavedDrawing).strokes)) continue;
    const { id, strokes, h } = d as SavedDrawing;
    const clean = strokes.map(cleanStroke).filter((x): x is DrawStroke => x !== null);
    if (!clean.length || out.some((o) => o.id === id)) continue;
    out.push({ id: finite(id) ? id : out.length, strokes: clean, ...(finite(h) && h > 0 ? { h } : {}) });
  }
  return out.slice(0, GALLERY_MAX);
}
