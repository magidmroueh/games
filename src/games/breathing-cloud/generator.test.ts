import { describe, expect, it } from 'vitest';
import { BREATH_CHOICES, BREATH_MS, breathAt, ease, IN_MS, OUT_MS, totalMs } from './generator';

describe('breathing cloud', () => {
  it('breathes in for 4 seconds and out for 6', () => {
    expect(IN_MS).toBe(4000);
    expect(OUT_MS).toBe(6000);
    expect(breathAt(0, 5)).toMatchObject({ phase: 'in', done: 0, size: 0 });
    expect(breathAt(3999, 5).phase).toBe('in');
    expect(breathAt(4000, 5)).toMatchObject({ phase: 'out', done: 0, size: 1 });
    expect(breathAt(9999, 5).phase).toBe('out');
    expect(breathAt(10000, 5)).toMatchObject({ phase: 'in', done: 1 });
  });

  it('counts whole breaths and ends after the chosen number', () => {
    expect(BREATH_CHOICES).toEqual([5, 10, 15]);
    for (const n of BREATH_CHOICES) {
      expect(totalMs(n)).toBe(n * BREATH_MS);
      expect(breathAt(totalMs(n) - 1, n)).toMatchObject({ phase: 'out', done: n - 1 });
      expect(breathAt(totalMs(n), n)).toMatchObject({ phase: 'done', done: n });
      expect(breathAt(totalMs(n) + 99999, n)).toMatchObject({ phase: 'done', done: n });
      for (let b = 0; b < n; b++) expect(breathAt(b * BREATH_MS + 5000, n).done).toBe(b);
    }
  });

  it('grows and shrinks smoothly, staying between 0 and 1', () => {
    let prev = -1;
    for (let t = 0; t < IN_MS; t += 50) {
      const s = breathAt(t, 1).size;
      expect(s).toBeGreaterThanOrEqual(prev);
      prev = s;
    }
    prev = breathAt(IN_MS, 1).size;
    expect(prev).toBe(1);
    for (let t = IN_MS; t < BREATH_MS; t += 50) {
      const s = breathAt(t, 1).size;
      expect(s).toBeLessThanOrEqual(prev);
      expect(s).toBeGreaterThanOrEqual(0);
      prev = s;
    }
    expect(ease(-1)).toBe(0);
    expect(ease(2)).toBe(1);
  });

  it('handles odd input calmly', () => {
    expect(breathAt(-500, 5)).toMatchObject({ phase: 'in', done: 0 });
    expect(breathAt(0, 0).phase).toBe('done');
    expect(totalMs(-3)).toBe(0);
  });
});
