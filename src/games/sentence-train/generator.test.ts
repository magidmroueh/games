import { describe, expect, it } from 'vitest';
import { canPlace, carriageWords, generate, solvedOrder } from './generator';
import { createRng, LEVELS } from '~/lib/rng';
import { PICTURES } from '../letter-pond/art';

const WORDS: Record<number, [number, number]> = { 1: [3, 4], 2: [5, 6], 3: [7, 8] };

describe('sentence train', () => {
  it('every accepted order can be built, and is accepted', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        p.orders.forEach((order, k) => {
          const placed: (string | null)[] = order.map(() => null);
          // Fill in a random slot order, not just left to right.
          for (const i of createRng(seed + k).shuffle(order.map((_, j) => j))) {
            expect(canPlace(p, placed, i, order[i]!)).toBe(true);
            placed[i] = order[i]!;
          }
          expect(solvedOrder(p, placed)).toBe(k);
        });
      }
  });

  it('never gets stuck: any carriage placed so far still leads to a sentence', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        const rng = createRng(seed);
        const placed: (string | null)[] = p.cars.map(() => null);
        const yard = p.cars.map((c) => c.word);
        // Make random allowed moves until full.
        for (let guard = 0; yard.length && guard < 500; guard++) {
          const w = rng.pick(yard);
          const slot = rng.int(0, placed.length - 1);
          if (!canPlace(p, placed, slot, w)) continue;
          placed[slot] = w;
          yard.splice(yard.indexOf(w), 1);
        }
        expect(yard).toHaveLength(0);
        expect(solvedOrder(p, placed)).toBeGreaterThanOrEqual(0);
      }
  });

  it('fits each level, and the yard never starts as a sentence', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        const [lo, hi] = WORDS[level]!;
        expect(p.cars.length >= lo && p.cars.length <= hi).toBe(true);
        expect(p.clues).toBe(level === 2);
        expect(solvedOrder(p, p.cars.map((c) => c.word))).toBe(-1);
        for (const o of p.orders) expect([...o].sort()).toEqual(p.cars.map((c) => c.word).sort());
        if (level === 2) {
          expect(p.orders[0]![0]![0]).toMatch(/[A-Z]/);
          expect(p.orders[0]!.at(-1)!.endsWith('.')).toBe(true);
        } else for (const w of p.cars) expect(w.word).not.toContain('.');
      }
  });

  it('level 1 always shows a picture of the sentence', () => {
    for (let seed = 0; seed < 300; seed++) {
      const p = generate(1, seed);
      expect(PICTURES[p.picture!], p.texts[0]).toBeTruthy();
      expect(generate(2, seed).picture).toBeUndefined();
    }
  });

  it('level 3 sometimes accepts more than one order', () => {
    const multi = Array.from({ length: 100 }, (_, s) => generate(3, s)).filter((p) => p.orders.length > 1);
    expect(multi.length).toBeGreaterThan(20);
  });

  it('drops the capital and full stop without clues, but keeps "I"', () => {
    expect(carriageWords('The dog barks.', false)).toEqual(['the', 'dog', 'barks']);
    expect(carriageWords('I like cake.', false)).toEqual(['I', 'like', 'cake']);
    expect(carriageWords('The dog barks.', true)).toEqual(['The', 'dog', 'barks.']);
  });
});
