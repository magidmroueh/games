import { describe, expect, it } from 'vitest';
import { generate, mix, RAINBOW } from './generator';

describe('colour mixer', () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: exactly one choice is right, by the mixing rules`, () => {
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        if (p.mode === 'rainbow') {
          expect([...p.tray].sort()).toEqual([...RAINBOW].sort());
          expect(p.tray).not.toEqual(RAINBOW);
          continue;
        }
        expect(p.choices).toHaveLength(3);
        expect(new Set(p.choices).size).toBe(3);
        if (p.mode === 'mix') {
          expect(mix(p.medium, p.a, p.b)).toBe(p.answer);
          expect(p.choices.filter((c) => c === mix(p.medium, p.a, p.b))).toHaveLength(1);
        } else {
          expect(mix(p.medium, p.a, p.answer)).toBe(p.result);
          expect(p.choices.filter((c) => mix(p.medium, p.a, c) === p.result)).toHaveLength(1);
        }
      }
    });
  }

  it('level 1 is paint, level 3 is light or the rainbow', () => {
    for (let seed = 0; seed < 100; seed++) {
      const p1 = generate(1, seed);
      if (p1.mode !== 'rainbow') expect(p1.medium).toBe('paint');
      const p3 = generate(3, seed);
      if (p3.mode !== 'rainbow') expect(p3.medium).toBe('light');
    }
  });

  it('mixing rules match real colour mixing', () => {
    expect(mix('paint', 'blue', 'yellow')).toBe('green');
    expect(mix('light', 'lRed', 'lGreen')).toBe('lYellow');
    expect(mix('tint', 'blue', 'white')).toBe('lightBlue');
  });
});
