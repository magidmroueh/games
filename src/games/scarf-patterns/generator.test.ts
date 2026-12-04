import { describe, expect, it } from 'vitest';
import { generate, predictRepeating, sameStripe } from './generator';

describe('scarf patterns', () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: exactly one choice is right, choices are distinct`, () => {
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        const answer = p.stripes[p.missing]!;
        expect(p.choices).toHaveLength(3);
        expect(p.choices.filter((c) => sameStripe(c, answer))).toHaveLength(1);
        for (let i = 0; i < 3; i++)
          for (let j = i + 1; j < 3; j++) expect(sameStripe(p.choices[i]!, p.choices[j]!)).toBe(false);
      }
    });
  }

  it('repeating patterns are unambiguous: the visible stripes predict the answer', () => {
    for (const level of [1, 2, 3] as const) {
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        if (!['AB', 'ABB', 'ABC', 'twoAttr'].includes(p.mode)) continue;
        const pred = predictRepeating(p.stripes, p.missing);
        expect(pred).not.toBeNull();
        expect(sameStripe(pred!, p.stripes[p.missing]!)).toBe(true);
      }
    }
  });

  it('number scarves follow their rule', () => {
    for (let seed = 0; seed < 300; seed++) {
      const p = generate(3, seed);
      if (p.mode !== 'numbers') continue;
      const nums = p.stripes.map((s) => s.num!);
      const diffs = nums.slice(1).map((n, i) => n - nums[i]!);
      const constant = diffs.every((d) => d === diffs[0]);
      const growing = diffs.every((d, i) => i === 0 || d === diffs[i - 1]! + 1);
      expect(constant || growing).toBe(true);
      expect(p.missing).toBeGreaterThanOrEqual(3);
    }
  });

  it('level 1 only uses AB and ABB; level 2 uses ABC and growing', () => {
    for (let seed = 0; seed < 100; seed++) {
      expect(['AB', 'ABB']).toContain(generate(1, seed).mode);
      expect(['ABC', 'growing']).toContain(generate(2, seed).mode);
    }
  });
});
