import { describe, expect, it } from 'vitest';
import { everyday } from './everyday';
import { DAY_EVENTS, MARKET_ITEMS, SEASONS } from '../everyday.types';

const unique = (xs: readonly string[]) => new Set(xs).size === xs.length;

describe('everyday content', () => {
  it('lists every day event once, in the order of the ids', () => {
    expect(everyday.dayEvents.map((e) => e.id)).toEqual([...DAY_EVENTS]);
    expect(unique(everyday.dayEvents.map((e) => e.name))).toBe(true);
    for (const e of everyday.dayEvents) expect(e.name.length).toBeGreaterThan(2);
  });

  it('has seven different days and twelve different months', () => {
    expect(everyday.weekdays).toHaveLength(7);
    expect(everyday.months).toHaveLength(12);
    expect(unique(everyday.weekdays)).toBe(true);
    expect(unique(everyday.months)).toBe(true);
    for (const n of [...everyday.weekdays, ...everyday.months]) expect(n).toMatch(/^[A-Z][a-z]+$/);
  });

  it('puts every month in exactly one season, three per season, in season order', () => {
    expect(everyday.seasons.map((s) => s.id)).toEqual([...SEASONS]);
    expect(unique(everyday.seasons.map((s) => s.name))).toBe(true);
    const all = everyday.seasons.flatMap((s) => s.months);
    expect([...all].sort((a, b) => a - b)).toEqual([...Array(12).keys()]);
    for (const s of everyday.seasons) {
      expect(s.months).toHaveLength(3);
      // three months in a row
      expect((s.months[1]! - s.months[0]! + 12) % 12).toBe(1);
      expect((s.months[2]! - s.months[1]! + 12) % 12).toBe(1);
    }
  });

  it('names every market item once', () => {
    expect(everyday.market.items.map((i) => i.id)).toEqual([...MARKET_ITEMS]);
    expect(unique(everyday.market.items.map((i) => i.name))).toBe(true);
    for (const i of everyday.market.items) expect(i.name).toMatch(/^[A-Z][a-z]+$/);
  });
});
