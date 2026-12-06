import { describe, expect, it } from 'vitest';
import { findNext, type Box } from './focus';

const box = (x: number, y: number, w = 100, h = 60): Box => ({ x, y, w, h });

describe('focus grid navigation', () => {
  // A lobby-like layout: a header row of buttons (different heights), then a 4-column grid.
  const header = [box(0, 0, 300, 70), box(320, 4, 120, 60), box(460, 4, 120, 60)];
  const grid = [0, 1, 2, 3].map((i) => box(i * 220, 120, 200, 100)).concat([0, 1, 2, 3].map((i) => box(i * 220, 240, 200, 100)));
  const all = [...header, ...grid];

  it('moves along a row and stops at its end', () => {
    expect(findNext(all[0]!, all, 'right')).toBe(1);
    expect(findNext(all[1]!, all, 'right')).toBe(2);
    expect(findNext(all[2]!, all, 'right')).toBe(-1);
    expect(findNext(all[3]!, all, 'left')).toBe(-1);
  });
  it('down never lands on an item in the same row, even when heights differ', () => {
    expect(findNext(all[0]!, all, 'down')).toBe(3);
    expect(findNext(all[2]!, all, 'down')).toBe(5);
  });
  it('up and down between grid rows keep the column', () => {
    expect(findNext(all[5]!, all, 'down')).toBe(9);
    expect(findNext(all[10]!, all, 'up')).toBe(6);
  });
  it('prefers items that line up over nearer ones off to the side', () => {
    const boxes = [box(0, 0), box(400, 10), box(160, 300)];
    expect(findNext(boxes[0]!, boxes, 'right')).toBe(1);
    expect(findNext(boxes[0]!, boxes, 'down')).toBe(2);
  });
  it('returns -1 when nothing is in that direction', () => {
    expect(findNext(all[10]!, all, 'down')).toBe(-1);
    expect(findNext(all[0]!, all, 'up')).toBe(-1);
  });
});
