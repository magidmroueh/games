import { createRng, type Level } from '~/lib/rng';

/** Widths and heights are in grid units; centres snap to half units. */
export interface Block {
  w: number;
  h: number;
  /** A heavy stone block: it must be one of the bottom two. */
  heavy: boolean;
}
export interface Placed {
  /** Index into the puzzle's blocks. */
  block: number;
  /** Centre, in units from the left of the building area. */
  cx: number;
}
export interface TowerPuzzle {
  blocks: Block[];
  /** Target height in units: the tower must reach it (every block is needed). */
  target: number;
}

/** A block may be at most this much wider than the block under it. */
export const MARGIN = 1;
/** Width of the building area, in units. */
export const AREA = 12;
/** "Low" means one of the bottom two blocks. */
export const LOW = 2;

export type Reason = 'offCentre' | 'tooWide' | 'heavyHigh';
export interface Judgement {
  stands: boolean;
  /** Tower index (0 = bottom) of the lowest block that would not stand. */
  problem: number | null;
  reason: Reason | null;
}

/**
 * The rule. The tower stands if each block's centre sits over the block below (strictly
 * inside its width), no block is wider than the one under it by more than MARGIN, and a
 * heavy block is one of the bottom two.
 */
export function judge(blocks: readonly Block[], tower: readonly Placed[]): Judgement {
  for (let i = 0; i < tower.length; i++) {
    const b = blocks[tower[i]!.block]!;
    if (i > 0) {
      const under = blocks[tower[i - 1]!.block]!;
      if (Math.abs(tower[i]!.cx - tower[i - 1]!.cx) >= under.w / 2) return { stands: false, problem: i, reason: 'offCentre' };
      if (b.w > under.w + MARGIN) return { stands: false, problem: i, reason: 'tooWide' };
    }
    if (b.heavy && i >= LOW) return { stands: false, problem: i, reason: 'heavyHigh' };
  }
  return { stands: true, problem: null, reason: null };
}

export const height = (blocks: readonly Block[], tower: readonly Placed[]) => tower.reduce((s, p) => s + blocks[p.block]!.h, 0);

/** Snap a centre to half units and keep the whole block inside the area. */
export function snapCentre(w: number, cx: number): number {
  const s = Math.round(cx * 2) / 2;
  return Math.min(AREA - w / 2, Math.max(w / 2, s));
}

function permutations(n: number): number[][] {
  if (n === 0) return [[]];
  return permutations(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]));
}

/** Every stacking order (all centres lined up) that stands. */
export function standingOrders(p: TowerPuzzle): number[][] {
  return permutations(p.blocks.length).filter((order) => judge(p.blocks, order.map((block) => ({ block, cx: AREA / 2 }))).stands);
}

/** Widest at the bottom (heavy last among equals): what a child might try first. */
export const widestFirst = (blocks: readonly Block[]) =>
  blocks.map((_, i) => i).sort((a, b) => blocks[b]!.w - blocks[a]!.w || Number(blocks[a]!.heavy) - Number(blocks[b]!.heavy));

export function generate(level: Level, seed: number): TowerPuzzle {
  const rng = createRng(seed);
  for (;;) {
    let blocks: Block[];
    if (level === 1) {
      // Clearly different widths, so the order is easy to see.
      const top = rng.int(2, 3);
      const ws = [top + rng.int(4, 5), 0, top];
      ws[1] = top + rng.int(2, ws[0]! - top - 2);
      const tall = rng.int(0, 3); // at most one tall block (3 = none)
      blocks = ws.map((w, i) => ({ w, h: i === tall ? 2 : 1, heavy: false }));
    } else if (level === 2) {
      const narrow = rng.shuffle([1, 2, 2]).slice(0, 2);
      const wide = rng.shuffle([3, 4, 5, 6, 7]).slice(0, 3);
      blocks = [
        ...narrow.map((w) => ({ w, h: rng.chance(0.6) ? 2 : 1, heavy: false })),
        ...wide.map((w) => ({ w, h: 1, heavy: false })),
      ];
    } else {
      const ws = Array.from({ length: 6 }, () => rng.int(2, 7));
      const heavy = rng.int(0, 5);
      blocks = ws.map((w, i) => ({ w, h: i !== heavy && rng.chance(0.2) ? 2 : 1, heavy: i === heavy }));
    }
    const p: TowerPuzzle = { blocks: rng.shuffle(blocks), target: blocks.reduce((s, b) => s + b.h, 0) };
    if (p.target > (level === 3 ? 8 : 7)) continue;
    if (standingOrders(p).length === 0) continue;
    if (level === 3) {
      // The heavy block must not be the widest, and widest-first must not be enough.
      const naive = widestFirst(p.blocks);
      if (p.blocks[naive[0]!]!.heavy) continue;
      if (judge(p.blocks, naive.map((block) => ({ block, cx: AREA / 2 }))).stands) continue;
    }
    // The pile should not already be in the right order.
    if (judge(p.blocks, p.blocks.map((_, block) => ({ block, cx: AREA / 2 }))).stands) continue;
    return p;
  }
}
