import { describe, expect, it } from 'vitest';
import { ART, area, contains, fits, generate, norm, PICTURES, slotFor } from './generator';
import { LEVELS } from '~/lib/rng';

describe('shape harbour', () => {
  it('every picture is made of non-overlapping pieces: 3, 5 and 7', () => {
    for (const pic of PICTURES)
      ART[pic].forEach((slots, li) => {
        expect(slots).toHaveLength([3, 5, 7][li]!);
        for (let x = -1.95; x < 8; x += 0.1)
          for (let y = -1.95; y < 8; y += 0.1) {
            const n = slots.filter((s) => contains(s, [x, y])).length;
            expect(n).toBeLessThanOrEqual(1);
          }
      });
  });

  it('every piece can be turned (in the level steps) to fit its own spot, and a drop there finds it', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 150; seed++) {
        const p = generate(level, seed);
        const filled = p.pieces.map(() => false);
        p.pieces.forEach((piece, i) => {
          const turns = p.step === 0 ? [0] : Array.from({ length: 360 / p.step }, (_, k) => k * p.step);
          const rot = turns.map((k) => norm(piece.trayRot + k)).find((r) => fits(p, i, r, i));
          expect(rot).toBeDefined();
          const inside = piece.slot.reduce((a, q) => [a[0] + q[0] / piece.slot.length, a[1] + q[1] / piece.slot.length] as [number, number], [0, 0]);
          const j = slotFor(p, i, rot!, inside, filled);
          expect(j).not.toBeNull();
          filled[j!] = true;
        });
        expect(filled.every(Boolean)).toBe(true);
      }
  });

  it('L1 needs no turning; L2 and L3 start with some pieces turned', () => {
    for (let seed = 0; seed < 100; seed++) {
      expect(generate(1, seed).pieces.every((q) => q.trayRot === 0)).toBe(true);
      for (const level of [2, 3] as const) {
        const p = generate(level, seed);
        expect(p.pieces.filter((q, i) => !fits(p, i, q.trayRot, i)).length).toBeGreaterThanOrEqual(2);
        expect(p.pieces.every((q) => q.trayRot % p.step === 0)).toBe(true);
      }
    }
  });

  it('L3 asks about a single largest piece', () => {
    for (let seed = 0; seed < 100; seed++) {
      const p = generate(3, seed);
      const areas = p.pieces.map((q) => area(q.slot));
      const max = Math.max(...areas);
      expect(areas.filter((a) => a === max)).toHaveLength(1);
      expect(p.largest).toBe(areas.indexOf(max));
    }
  });
});
