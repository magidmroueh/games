import { describe, expect, it } from 'vitest';
import { beatIndexOfDrop, drops, generate, isValid, press, timeline, units, type Tap } from './generator';
import { LEVELS } from '~/lib/rng';

describe('rhythm rain', () => {
  it('every pattern can be tapped back with the long and short buttons', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        expect(isValid(p, level)).toBe(true);
        let attempt: Tap[] = [];
        const want = drops(p.beats);
        want.forEach((tap, i) => {
          const r = press(p.beats, attempt, tap);
          expect(r.result).toBe(i === want.length - 1 ? 'solved' : 'more');
          attempt = r.attempt;
        });
        expect(attempt).toEqual(want);
      }
  });

  it('keeps each level to its beats: 3–4, 5–6 with rests, 8 and hidden', () => {
    for (let seed = 0; seed < 500; seed++) {
      const a = generate(1, seed);
      expect(a.beats.length).toBeGreaterThanOrEqual(3);
      expect(a.beats.length).toBeLessThanOrEqual(4);
      expect(a.beats).not.toContain('rest');
      expect(a.hideAfterFirst).toBe(false);
      const b = generate(2, seed);
      expect(b.beats.length).toBeGreaterThanOrEqual(5);
      expect(b.beats.length).toBeLessThanOrEqual(6);
      expect(b.beats).toContain('rest');
      const c = generate(3, seed);
      expect(c.beats).toHaveLength(8);
      expect(c.hideAfterFirst).toBe(true);
    }
  });

  it('a wrong tap clears the attempt, so the child can start again', () => {
    const beats = ['long', 'short', 'rest', 'long'] as const;
    let r = press(beats, [], 'long');
    r = press(beats, r.attempt, 'long');
    expect(r).toEqual({ attempt: [], result: 'wrong' });
    r = press(beats, [], 'long');
    r = press(beats, r.attempt, 'short');
    r = press(beats, r.attempt, 'long');
    expect(r.result).toBe('solved');
    expect(beatIndexOfDrop(beats, 2)).toBe(3);
  });

  it('long drops last longer than short ones in the playback', () => {
    const { slots, total } = timeline(['short', 'long', 'rest', 'short']);
    expect(slots[1]!.dur).toBeGreaterThan(slots[0]!.dur * 1.8);
    for (let i = 1; i < slots.length; i++) expect(slots[i]!.start).toBeGreaterThanOrEqual(slots[i - 1]!.start + slots[i - 1]!.dur);
    expect(total).toBeGreaterThan(slots[3]!.start);
    expect(units('long')).toBe(2);
  });

  it('is deterministic', () => {
    expect(generate(3, 7)).toEqual(generate(3, 7));
  });
});
