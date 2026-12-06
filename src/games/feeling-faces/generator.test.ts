import { describe, expect, it } from 'vitest';
import { generate, isAccepted, isGoodPair, situationsFor } from './generator';
import { BASIC_FEELINGS, FEELINGS } from '~/content/feelings.types';
import { LEVELS } from '~/lib/rng';

describe('feeling faces', () => {
  it("every situation's acceptable answers exist", () => {
    for (const level of LEVELS)
      for (const s of situationsFor(level)) for (const f of s.accept) expect(FEELINGS).toContain(f);
  });

  it('every puzzle shows 4 different faces and at least one that fits', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        expect(p.faces).toHaveLength(4);
        expect(new Set(p.faces).size).toBe(4);
        for (const f of p.faces) expect(FEELINGS).toContain(f);
        expect(p.faces.some((f) => isAccepted(p, f))).toBe(true);
        expect(p.situation.level).toBe(level);
      }
  });

  it('level 1 always shows the four basic faces', () => {
    for (let seed = 0; seed < 300; seed++) expect([...generate(1, seed).faces].sort()).toEqual([...BASIC_FEELINGS].sort());
  });

  it('level 2 has exactly one fitting face among the four', () => {
    for (let seed = 0; seed < 500; seed++) {
      const p = generate(2, seed);
      expect(p.pick).toBe(1);
      expect(p.faces.filter((f) => isAccepted(p, f))).toHaveLength(1);
    }
  });

  it('every level 3 puzzle has a valid pair among its faces', () => {
    for (let seed = 0; seed < 500; seed++) {
      const p = generate(3, seed);
      expect(p.pick).toBe(2);
      const pairs = p.faces.flatMap((a) => p.faces.map((b) => [a, b] as const)).filter(([a, b]) => isGoodPair(p, a, b));
      expect(pairs.length).toBeGreaterThan(0);
      expect(isGoodPair(p, p.faces[0]!, p.faces[0]!)).toBe(false);
    }
  });

  it('uses every situation and is deterministic', () => {
    for (const level of LEVELS) {
      const seen = new Set<string>();
      for (let seed = 0; seed < 2000; seed++) seen.add(generate(level, seed).situation.id);
      expect(seen.size).toBe(situationsFor(level).length);
    }
    expect(generate(3, 7)).toEqual(generate(3, 7));
  });
});
