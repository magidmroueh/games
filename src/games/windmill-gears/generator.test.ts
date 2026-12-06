import { describe, expect, it } from 'vitest';
import { generate, initialState, lastTurns, nextSafeMove, spinOf } from './generator';
import { LEVELS } from '~/lib/rng';

describe('windmill gears', () => {
  it('answers follow real gear rules (opposite neighbours, speed ∝ 1/teeth)', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        const n = p.teeth.length;
        expect(n).toBeGreaterThanOrEqual(2);
        expect(n).toBeLessThanOrEqual(4);
        expect(p.choices).toContain(p.answer);
        expect(new Set(p.choices).size).toBe(p.choices.length);
        // simulate: angle of each gear when the first turns once
        let speed = 1, dir = p.first === 'cw' ? 1 : -1;
        for (let i = 1; i < n; i++) {
          speed *= p.teeth[i - 1]! / p.teeth[i]!;
          dir = -dir;
        }
        if (p.question === 'direction') expect(p.answer).toBe(dir === 1 ? 'cw' : 'ccw');
        if (p.question === 'speed') expect(p.answer).toBe(speed > 1 + 1e-9 ? 'faster' : speed < 1 - 1e-9 ? 'slower' : 'same');
        if (p.question === 'turns') {
          const a = Number(p.answer);
          expect(a).toBeCloseTo(p.firstTurns * speed, 9);
          expect(Number.isInteger(a * 2)).toBe(true);
          expect(p.choices).toHaveLength(3);
          p.choices.forEach((c) => expect(Number.isInteger(Number(c) * 2)).toBe(true));
        }
        expect(spinOf(p.first, 0)).toBe(p.first);
        expect(lastTurns(p.teeth, 1)).toBeCloseTo(speed, 9);
      }
  });

  it('hints never reveal the answer', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        let s = initialState();
        for (let k = 0; k < 4; k++) {
          const h = nextSafeMove(p, s);
          if (!h) break;
          if (h.kind === 'eliminate') {
            expect(h.choice).not.toBe(p.answer);
            s = { ...s, tried: [...s.tried, h.choice] };
          } else {
            expect(h.gear).toBeLessThan(p.teeth.length - 1);
            break;
          }
        }
        expect(p.choices.filter((c) => !s.tried.includes(c)).length).toBeGreaterThanOrEqual(2);
      }
  });
});
