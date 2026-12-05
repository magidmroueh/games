import { describe, expect, it } from 'vitest';
import { ALL_COINS, fits, generate, greedy, isSolved, minCoins, sum } from './generator';
import { LEVELS } from '~/lib/rng';

describe('coin jar', () => {
  it('every puzzle can be made exactly with the tray coins, without passing the target', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 400; seed++) {
        const p = generate(level, seed);
        const way = greedy(p.target, p.coins);
        const jar: number[] = [];
        for (const c of way) {
          expect(fits(jar, c, p.target)).toBe(true);
          jar.push(c);
        }
        expect(sum(jar)).toBe(p.target);
        expect(isSolved(p, jar)).toBe(true);
      }
  });

  it('keeps each level in its range', () => {
    for (let seed = 0; seed < 400; seed++) {
      const a = generate(1, seed);
      expect(a.target).toBeGreaterThanOrEqual(3);
      expect(a.target).toBeLessThanOrEqual(20);
      expect(a.coins).toEqual([1, 2, 5, 10]);
      expect(generate(2, seed).target).toBeLessThanOrEqual(200);
      const c = generate(3, seed);
      if (c.mode === 'change') {
        expect(c.paid! - c.price!).toBe(c.target);
        expect(c.target).toBeGreaterThan(0);
        expect(c.price).toBeGreaterThan(0);
      } else expect(c.mode).toBe('fewest');
    }
  });

  it('biggest-first is the fewest for euro coins, and fewest mode asks for exactly that', () => {
    for (let a = 1; a <= 500; a++) expect(greedy(a, ALL_COINS)).toHaveLength(minCoins(a, ALL_COINS));
    for (let seed = 0; seed < 400; seed++) {
      const p = generate(3, seed);
      if (p.mode !== 'fewest') continue;
      const ones = Array<number>(p.target).fill(1);
      expect(isSolved(p, ones)).toBe(p.fewest === p.target);
    }
  });

  it('is deterministic', () => {
    expect(generate(3, 42)).toEqual(generate(3, 42));
  });
});
