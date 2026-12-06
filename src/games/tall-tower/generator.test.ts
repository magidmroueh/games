import { describe, expect, it } from 'vitest';
import { AREA, generate, height, judge, MARGIN, snapCentre, standingOrders, widestFirst, type Block } from './generator';
import { LEVELS } from '~/lib/rng';

const B = (w: number, heavy = false, h = 1): Block => ({ w, h, heavy });
const stack = (order: number[], cx = AREA / 2) => order.map((block) => ({ block, cx }));

describe('tower rule', () => {
  it('a lined-up tower, widest at the bottom, stands', () => {
    expect(judge([B(6), B(4), B(2)], stack([0, 1, 2])).stands).toBe(true);
  });

  it('a block whose centre is not over the block below does not stand', () => {
    const blocks = [B(4), B(4)];
    expect(judge(blocks, [{ block: 0, cx: 6 }, { block: 1, cx: 7.5 }]).stands).toBe(true);
    const j = judge(blocks, [{ block: 0, cx: 6 }, { block: 1, cx: 8 }]);
    expect(j).toEqual({ stands: false, problem: 1, reason: 'offCentre' });
  });

  it('a block may be wider than the one under it only by the margin', () => {
    expect(MARGIN).toBe(1);
    expect(judge([B(3), B(4)], stack([0, 1])).stands).toBe(true);
    expect(judge([B(3), B(5)], stack([0, 1]))).toEqual({ stands: false, problem: 1, reason: 'tooWide' });
  });

  it('a heavy block must be one of the bottom two', () => {
    const blocks = [B(5), B(4), B(3, true)];
    expect(judge(blocks, stack([0, 1, 2]))).toEqual({ stands: false, problem: 2, reason: 'heavyHigh' });
    expect(judge(blocks, stack([0, 2, 1])).stands).toBe(true);
    // Heavy at the bottom; each block is only one unit wider than the one below.
    expect(judge(blocks, stack([2, 1, 0])).stands).toBe(true);
  });

  it('reports the lowest problem', () => {
    const j = judge([B(2), B(5), B(7)], stack([0, 1, 2]));
    expect(j.problem).toBe(1);
  });

  it('snaps centres to half units inside the area', () => {
    expect(snapCentre(4, 6.3)).toBe(6.5);
    expect(snapCentre(4, 0.4)).toBe(2);
    expect(snapCentre(6, 11)).toBe(9);
  });
});

describe('tower puzzles', () => {
  const SEEDS = 200;
  const counts = { 1: 3, 2: 5, 3: 6 } as const;

  it('every puzzle has a standing tower that reaches the target height', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < SEEDS; seed++) {
        const p = generate(level, seed);
        expect(p.blocks).toHaveLength(counts[level]);
        const orders = standingOrders(p);
        expect(orders.length).toBeGreaterThan(0);
        const tower = stack(orders[0]!);
        expect(judge(p.blocks, tower).stands).toBe(true);
        expect(height(p.blocks, tower)).toBe(p.target);
        for (const b of p.blocks) expect(b.w).toBeLessThanOrEqual(AREA);
      }
  });

  it('L1: three clearly different widths, so widest-first is the one way', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const p = generate(1, seed);
      const ws = p.blocks.map((b) => b.w).sort((a, b) => b - a);
      expect(ws[0]! - ws[1]!).toBeGreaterThan(MARGIN);
      expect(ws[1]! - ws[2]!).toBeGreaterThan(MARGIN);
      expect(standingOrders(p)).toEqual([widestFirst(p.blocks)]);
    }
  });

  it('L2: five blocks, some narrow', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const p = generate(2, seed);
      expect(p.blocks.filter((b) => b.w <= 2).length).toBeGreaterThanOrEqual(2);
      expect(p.blocks.some((b) => b.heavy)).toBe(false);
    }
  });

  it('L3: one heavy block that must go low, and widest-first is not enough', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const p = generate(3, seed);
      expect(p.blocks.filter((b) => b.heavy)).toHaveLength(1);
      const heavy = p.blocks.findIndex((b) => b.heavy);
      for (const order of standingOrders(p)) expect(order.indexOf(heavy)).toBeLessThan(2);
      expect(judge(p.blocks, stack(widestFirst(p.blocks))).stands).toBe(false);
    }
  });

  it('the pile never starts in a standing order', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < SEEDS; seed++) {
        const p = generate(level, seed);
        expect(judge(p.blocks, stack(p.blocks.map((_, i) => i))).stands).toBe(false);
      }
  });
});
