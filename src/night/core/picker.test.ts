import { describe, expect, it } from 'vitest';
import { createRng } from '~/lib/rng';
import { filterPool, pickFresh } from './picker';
import { greatCircleKm, toMap, fromMap } from './geo';

const pool = Array.from({ length: 10 }, (_, i) => ({ id: `q${i}`, difficulty: (['easy', 'medium', 'hard'] as const)[i % 3]!, topic: i < 5 ? 'a' : 'b' }));

describe('no-repeat picker', () => {
  it('never repeats until the pool is used up, then reshuffles', () => {
    const rng = createRng(4);
    let used: string[] = [];
    const seen: string[] = [];
    for (let k = 0; k < 3; k++) {
      const r = pickFresh(pool, used, 3, rng);
      seen.push(...r.picked.map((q) => q.id));
      used = r.used;
    }
    expect(new Set(seen).size).toBe(9);
    const r = pickFresh(pool, used, 3, rng); // 1 left: it comes first, then the pool reshuffles
    expect(r.picked[0]!.id).toBe(pool.find((q) => !seen.includes(q.id))!.id);
    expect(new Set(r.picked.map((q) => q.id)).size).toBe(3);
    expect(r.used.filter((id) => id.startsWith('q'))).toHaveLength(3);
  });
  it('keeps used ids of other pools', () => {
    const r = pickFresh(pool, ['other-1', ...pool.map((q) => q.id)], 2, createRng(1));
    expect(r.used).toContain('other-1');
    expect(r.picked).toHaveLength(2);
  });
  it('filters by topic and difficulty, widening difficulty when too few', () => {
    expect(filterPool(pool, { topic: 'a', difficulty: 'mixed', need: 1 }).every((q) => q.topic === 'a')).toBe(true);
    expect(filterPool(pool, { topic: 'all', difficulty: 'easy', need: 2 }).every((q) => q.difficulty === 'easy')).toBe(true);
    const wide = filterPool(pool, { topic: 'all', difficulty: 'hard', need: 5 });
    expect(wide.some((q) => q.difficulty === 'medium')).toBe(true);
  });
});

describe('great-circle distance', () => {
  it('matches known distances', () => {
    expect(greatCircleKm(48.8566, 2.3522, 51.5074, -0.1278)).toBeCloseTo(344, -1); // Paris–London
    expect(greatCircleKm(40.7128, -74.006, 51.5074, -0.1278)).toBeCloseTo(5570, -2); // New York–London
    expect(greatCircleKm(0, 0, 0, 180)).toBeCloseTo(20015, -1);
    expect(greatCircleKm(10, 10, 10, 10)).toBe(0);
  });
  it('the map projection is linear and reversible', () => {
    const p = toMap(-13.16, -72.55);
    const back = fromMap(p.x, p.y);
    expect(back.lat).toBeCloseTo(-13.16);
    expect(back.lon).toBeCloseTo(-72.55);
    expect(toMap(0, 0).x - toMap(0, -10).x).toBeCloseTo(toMap(0, 10).x - toMap(0, 0).x);
  });
});
