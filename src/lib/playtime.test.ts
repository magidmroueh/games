import { describe, expect, it } from 'vitest';
import { addPlay, adultSum, clean, DEFAULT_PLAYTIME, isLocked, MAX_TICK_MS, unlocked } from './playtime';
import { createRng } from './rng';

describe('play-time limit', () => {
  it('defaults to 15 minutes and cleans bad saved data', () => {
    expect(clean(undefined)).toEqual({ limitMin: 15, usedMs: 0 });
    expect(clean({ limitMin: 7, usedMs: -5 })).toEqual({ limitMin: 15, usedMs: 0 });
    expect(clean({ limitMin: 0, usedMs: 1000 })).toEqual({ limitMin: 0, usedMs: 1000 });
  });

  it('locks at the limit and stays locked until unlocked', () => {
    let s = DEFAULT_PLAYTIME;
    for (let i = 0; i < 15 * 12 - 1; i++) s = addPlay(s, 5000);
    expect(isLocked(s)).toBe(false);
    s = addPlay(s, 5000);
    expect(isLocked(s)).toBe(true);
    expect(isLocked(addPlay(s, 0))).toBe(true);
    expect(isLocked(unlocked(s))).toBe(false);
  });

  it('never counts long gaps (sleeping device, background tab), and Off never locks', () => {
    expect(addPlay(DEFAULT_PLAYTIME, 3_600_000).usedMs).toBe(MAX_TICK_MS);
    expect(addPlay(DEFAULT_PLAYTIME, -50).usedMs).toBe(0);
    expect(isLocked({ limitMin: 0, usedMs: 10 * 3_600_000 })).toBe(false);
  });

  it('asks grown-ups a two-digit sum with a carry', () => {
    for (let seed = 0; seed < 300; seed++) {
      const { a, b, answer } = adultSum(createRng(seed));
      expect(a).toBeGreaterThanOrEqual(10);
      expect(b).toBeGreaterThanOrEqual(10);
      expect((a % 10) + (b % 10)).toBeGreaterThanOrEqual(10);
      expect(answer).toBe(a + b);
    }
  });
});
