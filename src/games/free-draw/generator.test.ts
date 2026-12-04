import { describe, expect, it } from 'vitest';
import { addPoint, addToGallery, GALLERY_MAX, H, W, type DrawStroke } from './generator';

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
});
