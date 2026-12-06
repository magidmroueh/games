import { describe, expect, it } from 'vitest';
import { BACKWARDS_MAX, check, expected, FIREFLIES, FREQS, generate, LENGTHS, SPOTS, STEP_MS } from './generator';
import { LEVELS } from '~/lib/rng';

describe('firefly echo', () => {
  it('sequences stay in each level’s range, with no firefly twice in a row', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 600; seed++) {
        const p = generate(level, seed);
        expect(p.seq.length).toBeGreaterThanOrEqual(LENGTHS[level].min);
        expect(p.seq.length).toBeLessThanOrEqual(p.backwards ? BACKWARDS_MAX : LENGTHS[level].max);
        for (const f of p.seq) expect(f >= 0 && f < FIREFLIES).toBe(true);
        for (let i = 1; i < p.seq.length; i++) expect(p.seq[i]).not.toBe(p.seq[i - 1]);
        if (level < 3) expect(p.backwards).toBe(false);
      }
  });

  it('every sequence can be echoed, and one wrong tap is a miss', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 600; seed++) {
        const p = generate(level, seed);
        const want = expected(p);
        for (let i = 0; i < want.length; i++) {
          expect(check(p, want.slice(0, i))).toBe('ok');
          const wrong = (want[i]! + 1) % FIREFLIES;
          expect(check(p, [...want.slice(0, i), wrong])).toBe('miss');
        }
        expect(check(p, want)).toBe('done');
      }
  });

  it('backwards means the reverse order, and level 3 uses it sometimes', () => {
    let back = 0;
    for (let seed = 0; seed < 300; seed++) {
      const p = generate(3, seed);
      if (!p.backwards) continue;
      back++;
      expect(expected(p)).toEqual([...p.seq].reverse());
      if (p.seq.length > 1) expect(check(p, p.seq)).toBe(p.seq.join() === [...p.seq].reverse().join() ? 'done' : 'miss');
    }
    expect(back).toBeGreaterThan(50);
    expect(back).toBeLessThan(200);
    // Level 3 reaches 8.
    expect(Array.from({ length: 300 }, (_, s) => generate(3, s).seq.length)).toContain(8);
  });

  it('each firefly has its own pentatonic note and its own place', () => {
    expect(new Set(FREQS).size).toBe(FIREFLIES);
    // C D E G A: semitone steps 2, 2, 3, 2 from C5.
    const semis = FREQS.map((f) => Math.round(12 * Math.log2(f / 523.25)));
    expect(semis).toEqual([0, 2, 4, 7, 9]);
    expect(SPOTS).toHaveLength(FIREFLIES);
    for (let i = 0; i < FIREFLIES; i++)
      for (let j = i + 1; j < FIREFLIES; j++) {
        const a = SPOTS[i]!, b = SPOTS[j]!;
        // Far enough apart that 64 px buttons in a ~290 × 240 px meadow never overlap.
        const dx = (Math.abs(a.x - b.x) / 100) * 290, dy = (Math.abs(a.y - b.y) / 100) * 240;
        expect(dx >= 64 || dy >= 64).toBe(true);
      }
    expect(STEP_MS).toBe(700);
  });

  it('is deterministic', () => {
    expect(generate(3, 11)).toEqual(generate(3, 11));
  });
});
