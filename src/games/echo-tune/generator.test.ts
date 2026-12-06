import { describe, expect, it } from 'vitest';
import { FREQS, generate, isRebuilt, isValid, moves, rebuild, wrongSlots } from './generator';
import { LEVELS } from '~/lib/rng';

describe('echo tune', () => {
  it('every melody can be rebuilt from the given tiles', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 600; seed++) {
        const p = generate(level, seed);
        expect(isValid(p, level)).toBe(true);
        const way = rebuild(p.tiles, p.melody);
        expect(way).not.toBeNull();
        expect(new Set(way).size).toBe(p.melody.length); // each tile once
        const slots = way!.map((k) => p.tiles[k]!);
        expect(isRebuilt(p.melody, slots)).toBe(true);
        expect(wrongSlots(p.melody, slots)).toEqual([]);
      }
  });

  it('L1: 3 notes by step; L2: 4–5 notes; L3: 6 notes with jumps and a hidden stave', () => {
    for (let seed = 0; seed < 600; seed++) {
      const a = generate(1, seed);
      expect(a.melody).toHaveLength(3);
      expect(moves(a.melody).map(Math.abs)).toEqual([1, 1]);
      expect(a.tiles).toHaveLength(3);
      expect(a.hideAfterFirst).toBe(false);
      const b = generate(2, seed);
      expect(b.melody.length).toBeGreaterThanOrEqual(4);
      expect(b.melody.length).toBeLessThanOrEqual(5);
      const c = generate(3, seed);
      expect(c.melody).toHaveLength(6);
      expect(Math.max(...moves(c.melody).map(Math.abs))).toBeGreaterThanOrEqual(3);
      expect(c.hideAfterFirst).toBe(true);
      // The tray never already reads as the melody.
      for (const p of [a, b, c]) expect(p.melody.every((x, i) => p.tiles[i] === x)).toBe(false);
    }
  });

  it('uses a pentatonic set: no two notes a semitone apart', () => {
    const semis = FREQS.map((f) => Math.round(12 * Math.log2(f / 261.63)));
    for (let i = 1; i < semis.length; i++) expect(semis[i]! - semis[i - 1]!).toBeGreaterThanOrEqual(2);
  });

  it('finds wrong slots and leaves empty ones alone', () => {
    expect(wrongSlots([0, 1, 2], [0, 2, null])).toEqual([1]);
    expect(rebuild([1, 1, 2], [1, 2, 2])).toBeNull();
  });

  it('is deterministic', () => {
    expect(generate(2, 5)).toEqual(generate(2, 5));
  });
});
