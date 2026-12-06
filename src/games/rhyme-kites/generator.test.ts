import { describe, expect, it } from 'vitest';
import { canTie, generate, isSolved, PAIRS, rowH, SPARE } from './generator';
import { PICTURES } from '../letter-pond/art';
import { LEVELS } from '~/lib/rng';
import { content } from '~/content';

describe('rhyme kites', () => {
  it('every puzzle can be solved by tying each pair', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 400; seed++) {
        const p = generate(level, seed);
        expect(p.kites).toHaveLength(PAIRS[level] * 2 + SPARE[level]);
        const tied: number[] = [];
        for (let pair = 0; pair < p.pairs; pair++) {
          const [a, b] = p.kites.flatMap((k, i) => (k.pair === pair ? [i] : []));
          expect(b).toBeDefined();
          expect(canTie(p, a!, b!)).toBe(true);
          expect(isSolved(p, tied)).toBe(false);
          tied.push(pair);
        }
        expect(isSolved(p, tied)).toBe(true);
      }
  });

  it('pairs are unambiguous: no kite rhymes with a kite from another pair, or with the spare', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 400; seed++) {
        const { kites } = generate(level, seed);
        expect(new Set(kites.map((k) => k.word)).size).toBe(kites.length);
        for (let i = 0; i < kites.length; i++)
          for (let j = i + 1; j < kites.length; j++) {
            const same = kites[i]!.pair !== null && kites[i]!.pair === kites[j]!.pair;
            expect(kites[i]!.sound === kites[j]!.sound).toBe(same);
            expect(canTie({ kites, pictures: false, pairs: 0, height: 0 }, i, j)).toBe(same);
          }
      }
  });

  it('fits each level', () => {
    for (let seed = 0; seed < 400; seed++) {
      const one = generate(1, seed);
      // Level 1: every kite shows a picture of its word; pairs are spelled alike at the end.
      expect(one.pictures).toBe(true);
      for (const k of one.kites) {
        expect(PICTURES[k.word], k.word).toBeTruthy();
        expect(k.word.endsWith(k.sound)).toBe(true);
      }
      const two = generate(2, seed);
      expect(two.kites.filter((k) => k.pair === null)).toHaveLength(1);
      for (const k of two.kites) expect(k.word.endsWith(k.sound)).toBe(true);
      // Level 3: each pair rhymes with a different spelling at the end.
      const three = generate(3, seed);
      for (let pair = 0; pair < three.pairs; pair++) {
        const [a, b] = three.kites.filter((k) => k.pair === pair);
        expect(a!.word.slice(-2)).not.toBe(b!.word.slice(-2));
      }
    }
  });

  it('every pictured rhyme word has a picture in the art', () => {
    for (const g of content.words.rhymes.sameSpelling) for (const w of g.pictures ?? []) expect(PICTURES[w], w).toBeTruthy();
  });

  it('kites never overlap', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 400; seed++) {
        const p = generate(level, seed);
        // Kite buttons are 80 × 84 px (84 × 104 with pictures); check on the narrowest sky (290 px).
        const [w, h] = p.pictures ? [84, 106] : [82, 86];
        for (let i = 0; i < p.kites.length; i++)
          for (let j = i + 1; j < p.kites.length; j++) {
            const a = p.kites[i]!;
            const b = p.kites[j]!;
            const apart = Math.abs(a.x - b.x) * 2.9 >= w! || Math.abs(a.y - b.y) >= h!;
            expect(apart).toBe(true);
          }
        expect(p.height).toBe(Math.ceil(p.kites.length / 3) * rowH(level) + 8);
      }
  });
});
