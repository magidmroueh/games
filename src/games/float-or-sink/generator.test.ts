import { describe, expect, it } from 'vitest';
import { CUBES, EVERYDAY, FLOATS, generate, solution } from './generator';

describe('float or sink', () => {
  it('level 1 uses everyday objects, level 2 same-size cubes of different materials', () => {
    for (let seed = 0; seed < 200; seed++) {
      expect(EVERYDAY).toContain(generate(1, seed).things[0]);
      expect(CUBES).toContain(generate(2, seed).things[0]);
    }
  });

  it('every object has an answer, and both answers occur in levels 1 and 2', () => {
    for (const level of [1, 2] as const) {
      const seen = new Set(Array.from({ length: 100 }, (_, s) => FLOATS[generate(level, s).things[0]!]));
      expect(seen).toEqual(new Set([true, false]));
    }
  });

  it('level 3: exactly one shape floats, and at least one sinks', () => {
    for (let seed = 0; seed < 300; seed++) {
      const p = generate(3, seed);
      expect(p.things.filter((t) => FLOATS[t])).toHaveLength(1);
      expect(p.things.some((t) => !FLOATS[t])).toBe(true);
      expect(solution(p)).not.toBeNull();
    }
  });
});
