import { describe, expect, it } from 'vitest';
import { canHop, EXTRAS, generate, isSolved } from './generator';
import { PICTURES } from './art';
import { content } from '~/content';
import { LEVELS } from '~/lib/rng';

describe('letter pond', () => {
  it('every pond can be hopped in order to spell its word', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        const used: number[] = [];
        for (const ch of p.word) {
          const i = p.pads.findIndex((pad, k) => pad.letter === ch && !used.includes(k));
          expect(i).toBeGreaterThanOrEqual(0);
          expect(canHop(p, used, i)).toBe(true);
          used.push(i);
          if (used.length < p.word.length) expect(isSolved(p, used)).toBe(false);
        }
        expect(isSolved(p, used)).toBe(true);
        // Once spelled, no pad is a hop any more.
        p.pads.forEach((_, k) => expect(canHop(p, used, k)).toBe(false));
      }
  });

  it('fits each level: word length, extra letters, picture or clue', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        const len = p.word.length;
        if (level === 1) expect(len).toBe(3);
        if (level === 2) expect(len >= 4 && len <= 5).toBe(true);
        if (level === 3) expect(len >= 6 && len <= 7).toBe(true);
        expect(p.pads).toHaveLength(len + EXTRAS[level]);
        const extras = p.pads.map((x) => x.letter).filter((c) => !p.word.includes(c));
        expect(extras).toHaveLength(EXTRAS[level]);
        expect([...p.pads.map((x) => x.letter)].filter((c) => p.word.includes(c)).sort()).toEqual([...p.word].sort());
        if (level === 3) {
          expect(p.picture).toBeUndefined();
          expect(p.clue).toBeTruthy();
        } else expect(PICTURES[p.picture!]).toBeTruthy();
      }
  });

  it('pads never overlap and stay inside the pond', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const { pads } = generate(level, seed);
        for (const a of pads) {
          expect(a.x).toBeGreaterThanOrEqual(10);
          expect(a.x).toBeLessThanOrEqual(90);
          expect(a.y).toBeGreaterThanOrEqual(10);
          expect(a.y).toBeLessThanOrEqual(80);
        }
        // In px on the smallest pond (290 × 260): centres at least one 60 px pad apart.
        for (let i = 0; i < pads.length; i++)
          for (let j = i + 1; j < pads.length; j++) {
            const dx = ((pads[i]!.x - pads[j]!.x) / 100) * 290;
            const dy = ((pads[i]!.y - pads[j]!.y) / 100) * 260;
            expect(Math.hypot(dx, dy)).toBeGreaterThanOrEqual(60);
          }
      }
  });

  it('every picture word has a picture in the art', () => {
    const { short, medium } = content.words.pond;
    for (const w of [...short, ...medium]) expect(PICTURES[w.id], w.id).toBeTruthy();
  });
});
