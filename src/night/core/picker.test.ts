import { describe, expect, it } from 'vitest';
import { createRng } from '~/lib/rng';
import { pickFresh } from './picker';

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
});
