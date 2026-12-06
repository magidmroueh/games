import type { Rng } from '~/lib/rng';

/**
 * Picks `n` items that have not been used yet. When the pool runs out, the pool's ids are
 * forgotten (reshuffled) and picking carries on, never repeating within one pick.
 * Returns the picked items and the new used list (ids from other pools are kept).
 */
export function pickFresh<T extends { id: string }>(pool: readonly T[], used: readonly string[], n: number, rng: Rng): { picked: T[]; used: string[] } {
  const usedSet = new Set(used);
  const picked = rng.shuffle(pool.filter((q) => !usedSet.has(q.id))).slice(0, n);
  let nextUsed = used.slice();
  if (picked.length < n) {
    const poolIds = new Set(pool.map((q) => q.id));
    const taken = new Set(picked.map((q) => q.id));
    picked.push(...rng.shuffle(pool.filter((q) => !taken.has(q.id))).slice(0, n - picked.length));
    nextUsed = nextUsed.filter((id) => !poolIds.has(id));
  }
  return { picked, used: [...nextUsed, ...picked.map((q) => q.id)] };
}
