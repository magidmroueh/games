import { describe, expect, it } from 'vitest';
import { cycleOf, fits, generate, isSolved, ownerOf } from './generator';
import { PICTURE_IDS } from './art';
import { content } from '~/content';
import { createRng, LEVELS } from '~/lib/rng';
import type { StageId } from '~/content/nature.types';

describe('life circles', () => {
  it('has a picture for every stage', () => {
    expect([...PICTURE_IDS].sort()).toEqual(content.nature.stages.map((s) => s.id).sort());
  });

  it('uses the butterfly at L1, frog, sunflower and chicken at L2, and 5–6 stages at L3', () => {
    const l2 = new Set<string>();
    for (let seed = 0; seed < 300; seed++) {
      const a = generate(1, seed);
      expect(a.cycle).toBe('butterfly');
      expect(a.order).toEqual(['butterfly-egg', 'caterpillar', 'chrysalis', 'butterfly']);
      expect(a.decoy).toBeNull();
      const b = generate(2, seed);
      l2.add(b.cycle);
      expect(b.order).toEqual(cycleOf(b.cycle).stages);
      expect(b.decoy).toBeNull();
      const c = generate(3, seed);
      expect(c.order).toEqual(cycleOf(c.cycle).detail);
      expect(c.order.length).toBeGreaterThanOrEqual(5);
      expect(c.order.length).toBeLessThanOrEqual(6);
    }
    expect([...l2].sort()).toEqual(['chicken', 'frog', 'sunflower']);
  });

  it('the L3 wrong card is from another animal and never belongs to the shown cycle', () => {
    for (let seed = 0; seed < 500; seed++) {
      const p = generate(3, seed);
      const d = p.decoy!;
      expect(d).toBeTruthy();
      expect(p.order).not.toContain(d);
      expect(cycleOf(p.cycle).stages).not.toContain(d);
      const owner = ownerOf(d);
      expect(owner.id).not.toBe(p.cycle);
      expect(owner.living).toBe('animal');
      // Never an egg, spawn or seed, which could be mistaken for this cycle's own first stage.
      expect(content.nature.stages.find((s) => s.id === d)!.look).toBeUndefined();
      // The wrong card never fits any place, whatever is already on the circle.
      for (let s = 0; s < p.order.length; s++) expect(fits(p, new Map(), s, d)).toBe(false);
    }
  });

  it('every puzzle is solvable in any order of placing, and only one turn of the cycle is accepted after the first card', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 200; seed++) {
        const p = generate(level, seed);
        const n = p.order.length;
        expect([...p.tray].filter((s) => s !== p.decoy).sort()).toEqual([...p.order].sort());
        expect(p.tray).toHaveLength(n + (level === 3 ? 1 : 0));
        const rng = createRng(seed);
        const turn = rng.int(0, n - 1);
        const placed = new Map<number, StageId>();
        for (const i of rng.shuffle(p.order.map((_, k) => k))) {
          const slot = (i - turn + n) % n;
          expect(fits(p, placed, slot, p.order[i]!)).toBe(true);
          // Once something is placed, no other place takes this card.
          if (placed.size > 0)
            for (let s = 0; s < n; s++) if (s !== slot && !placed.has(s)) expect(fits(p, placed, s, p.order[i]!)).toBe(false);
          placed.set(slot, p.order[i]!);
        }
        expect(isSolved(p, placed)).toBe(true);
      }
  });

  it('never accepts a filled place or a card already used', () => {
    const p = generate(2, 1);
    const placed = new Map<number, StageId>([[0, p.order[0]!]]);
    expect(fits(p, placed, 0, p.order[1]!)).toBe(false);
    expect(fits(p, placed, 1, p.order[0]!)).toBe(false);
    expect(fits(p, placed, 1, p.order[1]!)).toBe(true);
    // Counter-clockwise is not the cycle.
    expect(fits(p, placed, p.order.length - 1, p.order[1]!)).toBe(false);
  });
});
