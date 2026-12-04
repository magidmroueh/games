import { describe, expect, it } from 'vitest';
import { findSnapTarget } from './useDrag';

const rects = [
  { id: 'a', left: 0, top: 0, width: 100, height: 100 },
  { id: 'b', left: 200, top: 0, width: 100, height: 100 },
];

describe('findSnapTarget', () => {
  it('returns the target under the pointer', () => {
    expect(findSnapTarget({ x: 50, y: 50 }, rects)).toBe('a');
    expect(findSnapTarget({ x: 250, y: 50 }, rects)).toBe('b');
  });
  it('snaps to the nearest target within the radius', () => {
    expect(findSnapTarget({ x: 130, y: 50 }, rects)).toBe('a');
    expect(findSnapTarget({ x: 170, y: 50 }, rects)).toBe('b');
  });
  it('returns null when nothing is close', () => {
    expect(findSnapTarget({ x: 150, y: 400 }, rects)).toBeNull();
  });
});
