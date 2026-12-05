import { describe, expect, it } from 'vitest';
import { addPoint, addToGallery, cleanGallery, GALLERY_MAX, H, makeStamp, stampScale, STAMPS, W, WIDTHS, ERASER, eraserWidth, type DrawStroke } from './generator';

const empty: DrawStroke = { colour: '#3a82cc', width: 6, pts: [] };

describe('free draw', () => {
  it('keeps points on the paper and skips tiny moves', () => {
    let s = addPoint(empty, -10, 500);
    expect(s.pts).toEqual([0, H]);
    s = addPoint(s, 1, H - 1);
    expect(s.pts).toHaveLength(2);
    s = addPoint(s, W + 50, 10);
    expect(s.pts.slice(-2)).toEqual([W, 10]);
  });

  it('keeps at most 12 drawings, newest first, and ignores blank paper', () => {
    let g = addToGallery([], [empty], 0);
    expect(g).toHaveLength(0);
    for (let i = 0; i < 14; i++) g = addToGallery(g, [{ ...empty, pts: [1, 1, 50, 50] }], i);
    expect(g).toHaveLength(GALLERY_MAX);
    expect(g[0]!.id).toBe(13);
  });

  it('places stamps as one point on the paper', () => {
    const st = makeStamp('star', '#e0605a', 6, W + 9, -4, 500);
    expect(st).toEqual({ colour: '#e0605a', width: 6, pts: [W, 0], stamp: 'star' });
    expect(STAMPS).toHaveLength(6);
    expect(stampScale(WIDTHS[1])).toBeGreaterThan(stampScale(WIDTHS[0]));
  });

  it('erases with wide paper-coloured lines', () => {
    const e = addPoint({ colour: ERASER, width: eraserWidth(WIDTHS[0]), pts: [] }, 10, 10);
    expect(e.colour).toBe('#fbf7f2');
    expect(e.width).toBeGreaterThan(WIDTHS[1]);
  });

  it('cleans a saved gallery: malformed data is dropped, good drawings are kept', () => {
    expect(cleanGallery('nope')).toEqual([]);
    expect(cleanGallery({ a: 1 })).toEqual([]);
    const line: DrawStroke = { colour: '#3a82cc', width: 6, pts: [1, 2, 30, 40] };
    const stamp: DrawStroke = { colour: '#e0605a', width: 16, pts: [5, 5], stamp: 'star' };
    const raw = [
      { id: 1 },
      { id: 2, strokes: [{ colour: '#000', width: 6, pts: [1, 2, 3] }] },
      { id: 3, strokes: [{ ...stamp, stamp: 'dragon' }] },
      { id: 4, strokes: [line, { colour: 5, width: 6, pts: [] }], h: 520 },
      { id: 5, strokes: [stamp], h: -1 },
    ];
    expect(cleanGallery(raw)).toEqual([{ id: 4, strokes: [line], h: 520 }, { id: 5, strokes: [stamp] }]);
  });
});
