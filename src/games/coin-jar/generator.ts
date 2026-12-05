import { createRng, type Level } from '~/lib/rng';

/** Euro coin values in cents. */
export const ALL_COINS = [1, 2, 5, 10, 20, 50, 100, 200] as const;
export type Coin = (typeof ALL_COINS)[number];

export type Mode = 'make' | 'change' | 'fewest';

export interface CoinPuzzle {
  mode: Mode;
  /** Cents to put in the jar. */
  target: number;
  /** Coins in the tray (unlimited of each). */
  coins: Coin[];
  /** For "change": the price and the coin or note paid. */
  price?: number;
  paid?: number;
  /** For "fewest": the smallest number of coins that makes the target. */
  fewest?: number;
}

/** Fewest coins for an amount (exact, by counting every amount up to it). */
export function minCoins(amount: number, coins: readonly number[]): number {
  const best = new Array<number>(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++) for (const c of coins) if (c <= a) best[a] = Math.min(best[a]!, best[a - c]! + 1);
  return best[amount]!;
}

/** Biggest coins first: for euro coins this is always the fewest. */
export function greedy(amount: number, coins: readonly number[]): number[] {
  const out: number[] = [];
  let left = amount;
  for (const c of [...coins].sort((a, b) => b - a))
    while (c <= left) {
      out.push(c);
      left -= c;
    }
  return out;
}

export const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** A coin may go in only if it does not pass the target. */
export const fits = (inJar: readonly number[], coin: number, target: number) => sum(inJar) + coin <= target;

export function isSolved(p: CoinPuzzle, inJar: readonly number[]): boolean {
  if (sum(inJar) !== p.target) return false;
  return p.mode !== 'fewest' || inJar.length === p.fewest;
}

export function generate(level: Level, seed: number): CoinPuzzle {
  const rng = createRng(seed);
  if (level === 1) {
    return { mode: 'make', target: rng.int(3, 20), coins: [1, 2, 5, 10] };
  }
  const coins = [...ALL_COINS];
  if (level === 2) {
    // Friendly amounts: small ones exact, bigger ones in steps of 5 cents.
    const target = rng.chance(0.4) ? rng.int(11, 49) : rng.int(10, 40) * 5;
    return { mode: 'make', target, coins };
  }
  if (rng.chance(0.5)) {
    const paid = rng.pick([100, 200, 500] as const);
    const price = rng.int(Math.max(2, paid / 5 - 12), paid / 5 - 1) * 5 - rng.pick([0, 0, 1, 2]);
    return { mode: 'change', target: paid - price, coins, price, paid };
  }
  const target = rng.int(30, 190) - rng.pick([0, 0, 2, 3]);
  return { mode: 'fewest', target, coins, fewest: minCoins(target, coins) };
}
