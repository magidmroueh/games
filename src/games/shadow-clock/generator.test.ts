import { describe, expect, it } from 'vitest';
import { clockText, generate, hourFromAngle, matches, STEP, sunAngle } from './generator';

describe('shadow clock', () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: the target can be reached by moving the sun, and the start is not already right`, () => {
      for (let seed = 0; seed < 400; seed++) {
        const p = generate(level, seed);
        expect(p.target).toBeGreaterThanOrEqual(7);
        expect(p.target).toBeLessThanOrEqual(17);
        // Dragging to the target angle lands on a matching hour.
        expect(matches(level, p, hourFromAngle(sunAngle(p.target), STEP[level]))).toBe(true);
        if (p.mode === 'predict') {
          expect(p.choices).toHaveLength(3);
          expect(p.choices.filter((c) => matches(level, p, c))).toHaveLength(1);
        } else {
          expect(matches(level, p, p.start)).toBe(false);
        }
      }
    });
  }

  it('level 2 uses whole and half hours', () => {
    const halves = Array.from({ length: 100 }, (_, s) => generate(2, s).target % 1);
    expect(new Set(halves)).toEqual(new Set([0, 0.5]));
  });

  it('formats times on a 12 hour clock', () => {
    expect(clockText(13.5)).toBe('1:30');
    expect(clockText(12)).toBe('12:00');
    expect(clockText(9)).toBe('9:00');
  });
});
