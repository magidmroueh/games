import { describe, expect, it } from 'vitest';
import { addPoint, addToGallery, cleanGallery, GALLERY_MAX, symmetries, type Pt } from './generator';

describe('snowflake maker', () => {
  it('makes 12 symmetric copies that keep their distance from the centre', () => {
    const p: Pt = [0.3, 0.4];
    const copies = symmetries(p);
    expect(copies).toHaveLength(12);
    for (const [x, y] of copies) expect(Math.hypot(x, y)).toBeCloseTo(0.5, 2);
  });

  it('copies are spread around all six arms', () => {
    const angles = new Set(symmetries([0, -0.5]).map(([x, y]) => Math.round((Math.atan2(y, x) * 180) / Math.PI)));
    expect(angles.size).toBe(6);
  });

  it('skips tiny moves and keeps points inside the flake', () => {
    let s = addPoint([], [0, 0]);
    s = addPoint(s, [0.001, 0]);
    expect(s).toHaveLength(1);
    s = addPoint(s, [2, 0]);
    expect(s[1]).toEqual([1, 0]);
  });

  it('keeps at most 12 flakes, newest first, and ignores empty drawings', () => {
    let g = addToGallery([], [], 1);
    expect(g).toHaveLength(0);
    for (let i = 0; i < 15; i++) g = addToGallery(g, [[[0, 0], [0.5, 0.5]]], i);
    expect(g).toHaveLength(GALLERY_MAX);
    expect(g[0]!.id).toBe(14);
  });

  it('cleans a saved gallery: malformed data is dropped, good flakes are kept', () => {
    expect(cleanGallery(5)).toEqual([]);
    expect(cleanGallery({ a: 1 })).toEqual([]);
    const good = { id: 7, strokes: [[[0.1, 0.2], [0.3, 0.4]]] };
    const raw = [null, { id: 1 }, { id: 2, strokes: [[1, 2]] }, { id: 3, strokes: [[['x', 1]]] }, good, good];
    expect(cleanGallery(raw)).toEqual([good]);
    expect(cleanGallery(Array.from({ length: 20 }, (_, i) => ({ ...good, id: i })))).toHaveLength(GALLERY_MAX);
  });
});
