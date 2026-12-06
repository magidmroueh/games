export type Dir = 'up' | 'down' | 'left' | 'right';
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Distance between two 1-D ranges (0 when they overlap). */
const gap = (a0: number, a1: number, b0: number, b1: number) => Math.max(0, b0 - a1, a0 - b1);

/**
 * Spatial navigation: the best box in direction `dir` from `from`, or -1.
 * Only boxes that start beyond `from`'s centre count. The score favours boxes that line up
 * (ranges overlap on the other axis) and are near on the main axis.
 */
export function findNext(from: Box, boxes: readonly Box[], dir: Dir): number {
  const fc = { x: from.x + from.w / 2, y: from.y + from.h / 2 };
  let best = -1;
  let bestScore = Infinity;
  boxes.forEach((b, i) => {
    if (b === from) return;
    const c = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    const horizontal = dir === 'left' || dir === 'right';
    const sign = dir === 'right' || dir === 'down' ? 1 : -1;
    const ahead = (horizontal ? c.x - fc.x : c.y - fc.y) * sign;
    // The candidate must start past our centre: items in the same row (or column) never count.
    const lead = dir === 'right' ? b.x - fc.x : dir === 'left' ? fc.x - (b.x + b.w) : dir === 'down' ? b.y - fc.y : fc.y - (b.y + b.h);
    if (ahead <= 1 || lead < 0) return;
    const main = horizontal ? gap(from.x, from.x + from.w, b.x, b.x + b.w) : gap(from.y, from.y + from.h, b.y, b.y + b.h);
    const cross = horizontal ? gap(from.y, from.y + from.h, b.y, b.y + b.h) : gap(from.x, from.x + from.w, b.x, b.x + b.w);
    // Left and right stay in the row: they only reach items that overlap it.
    if (horizontal && cross > 0) return;
    const centreOff = Math.abs(horizontal ? c.y - fc.y : c.x - fc.x);
    const score = main + ahead * 0.05 + cross * 3 + centreOff * 0.1;
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return best;
}

export const KEY_DIRS: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
/** Remote "Back" arrives as Escape, Backspace or (some TVs) GoBack / BrowserBack. */
export const BACK_KEYS = new Set(['Escape', 'Backspace', 'GoBack', 'BrowserBack']);
