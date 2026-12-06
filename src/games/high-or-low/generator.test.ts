import { describe, expect, it } from 'vitest';
import { generate, isSolved, lowToHigh, misplaced, SCALE, wiggles } from './generator';
import { LEVELS } from '~/lib/rng';

describe('high or low', () => {
  it('every puzzle has one right staircase, and the waves alone can sort it', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        const notes = p.birds.map((b) => b.note);
        expect(new Set(notes).size).toBe(notes.length);
        // Silent play: sorting by the wave's wiggle count gives the same staircase.
        const byWave = [...p.birds].sort((a, b) => wiggles(a.note) - wiggles(b.note)).map((b) => b.id);
        expect(byWave).toEqual(lowToHigh(p));
        expect(isSolved(p, lowToHigh(p))).toBe(true);
        expect(misplaced(p, lowToHigh(p))).toEqual([]);
        // Never already in order on the wire.
        expect(isSolved(p, p.birds.map((b) => b.id))).toBe(false);
        for (const n of notes) expect(SCALE[n]).toBeGreaterThan(250);
      }
  });

  it('L1: 3 far-apart notes with a size hint; L2: 4 notes; L3: 5 close notes, no hint', () => {
    for (let seed = 0; seed < 500; seed++) {
      const a = generate(1, seed);
      expect(a.birds).toHaveLength(3);
      expect(a.sizeHint).toBe(true);
      const sa = [...a.birds].sort((x, y) => x.note - y.note);
      for (let k = 1; k < 3; k++) {
        expect(sa[k]!.note - sa[k - 1]!.note).toBeGreaterThanOrEqual(4);
        expect(sa[k]!.size).toBeLessThan(sa[k - 1]!.size); // lower is bigger
      }
      const b = generate(2, seed);
      expect(b.birds).toHaveLength(4);
      expect(new Set(b.birds.map((x) => x.size))).toEqual(new Set([1]));
      const c = generate(3, seed);
      expect(c.birds).toHaveLength(5);
      expect(c.sizeHint).toBe(false);
      expect(new Set(c.birds.map((x) => x.size))).toEqual(new Set([1]));
      const notes = c.birds.map((x) => x.note).sort((x, y) => x - y);
      expect(notes[4]! - notes[0]!).toBeLessThanOrEqual(6);
      for (let k = 1; k < 5; k++) expect(notes[k]! - notes[k - 1]!).toBeLessThanOrEqual(2);
      expect(new Set(c.birds.map((x) => x.colour)).size).toBe(5);
    }
  });

  it('finds the birds on the wrong steps', () => {
    const p = generate(2, 3);
    const right = lowToHigh(p);
    const swapped = [right[1]!, right[0]!, right[2]!, null];
    expect(misplaced(p, swapped)).toEqual([0, 1]);
  });

  it('is deterministic', () => {
    expect(generate(3, 11)).toEqual(generate(3, 11));
  });
});
