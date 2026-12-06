import { createRng, type Level } from '~/lib/rng';
import { MARKET_ITEMS, type MarketItem } from '~/content/everyday.types';

/** All money is in cents. */
export interface Product {
  /** Stable key, e.g. `apples-dear`. */
  key: string;
  item: MarketItem;
  /** The dearer of two versions (L2–L3). */
  dear: boolean;
  price: number;
  /** "2 for" offer: two of this cost `offer` together. */
  offer?: number;
}

export interface Unit {
  /** Unique per shelf unit, e.g. `lemons-plain#1`. */
  id: string;
  product: Product;
}

export interface MarketPuzzle {
  level: Level;
  budget: number;
  /** What must be bought (empty at L1: any items that fit). */
  list: { item: MarketItem; qty: number }[];
  /** Everything on the stall, one entry per single thing. */
  shelf: Unit[];
}

/** Basket total, with any "2 for" offer applied to each pair. */
export function total(units: readonly Unit[]): number {
  const count = new Map<string, { p: Product; n: number }>();
  for (const u of units) {
    const c = count.get(u.product.key) ?? { p: u.product, n: 0 };
    c.n++;
    count.set(u.product.key, c);
  }
  let sum = 0;
  for (const { p, n } of count.values()) sum += p.offer ? Math.floor(n / 2) * p.offer + (n % 2) * p.price : n * p.price;
  return sum;
}

export type Refusal = 'over' | 'enough' | null;

/** Why a unit can't go in the basket, or null if it can. Going over the budget is never allowed. */
export function refuse(p: MarketPuzzle, basket: readonly Unit[], u: Unit): Refusal {
  if (basket.some((b) => b.id === u.id)) return 'enough';
  const need = p.list.find((l) => l.item === u.product.item);
  if (p.list.length && (!need || basket.filter((b) => b.product.item === u.product.item).length >= need.qty)) return 'enough';
  if (total([...basket, u]) > p.budget) return 'over';
  return null;
}

export function isSolved(p: MarketPuzzle, basket: readonly Unit[]): boolean {
  if (basket.length === 0 || total(basket) > p.budget) return false;
  if (p.list.length === 0) return p.shelf.every((u) => basket.some((b) => b.id === u.id) || refuse(p, basket, u) !== null);
  return p.list.every((l) => basket.filter((b) => b.product.item === l.item).length === l.qty);
}

/** Every way to fill the list: one version per item (all units of an offer item). */
export function combinations(p: MarketPuzzle): Unit[][] {
  let out: Unit[][] = [[]];
  for (const l of p.list) {
    const keys = [...new Set(p.shelf.filter((u) => u.product.item === l.item).map((u) => u.product.key))];
    const next: Unit[][] = [];
    for (const base of out)
      for (const k of keys) {
        const units = p.shelf.filter((u) => u.product.key === k);
        if (units.length >= l.qty) next.push([...base, ...units.slice(0, l.qty)]);
      }
    out = next;
  }
  return out;
}

const units = (product: Product, n = 1): Unit[] => Array.from({ length: n }, (_, i) => ({ id: `${product.key}#${i}`, product }));
const plain = (item: MarketItem, price: number): Product => ({ key: `${item}-plain`, item, dear: false, price });
const dearer = (item: MarketItem, price: number): Product => ({ key: `${item}-dear`, item, dear: true, price });

export function generate(level: Level, seed: number): MarketPuzzle {
  const rng = createRng(seed);
  if (level === 1) {
    // Five things at €1–€3 and €5 to spend: pick any that fit until nothing more does.
    for (;;) {
      const items = rng.shuffle(MARKET_ITEMS).slice(0, 5);
      const prices = items.map(() => rng.int(1, 3) * 100);
      if (prices.reduce((a, b) => a + b, 0) < 800) continue;
      return { level, budget: 500, list: [], shelf: items.flatMap((it, i) => units(plain(it, prices[i]!))) };
    }
  }
  if (level === 2) {
    // Three things on the list, each in a cheaper and a dearer version, whole euros.
    const items = rng.shuffle(MARKET_ITEMS).slice(0, 3);
    const cheap = items.map(() => rng.int(1, 3) * 100);
    const dear = cheap.map((c) => c + rng.int(1, 2) * 100);
    const lo = cheap.reduce((a, b) => a + b, 0);
    const hi = dear.reduce((a, b) => a + b, 0);
    const budget = lo + rng.int(0, (hi - lo) / 100 - 1) * 100;
    const shelf = items.flatMap((it, i) => rng.shuffle([...units(plain(it, cheap[i]!)), ...units(dearer(it, dear[i]!))]));
    return { level, budget, list: items.map((item) => ({ item, qty: 1 })), shelf };
  }
  // Level 3: cents, two versions of three things, and one "2 for" offer on a fourth.
  const [a, b, c, o] = rng.shuffle(MARKET_ITEMS).slice(0, 4) as [MarketItem, MarketItem, MarketItem, MarketItem];
  const three = [a, b, c];
  const cheap = three.map(() => rng.int(8, 40) * 5);
  const dear = cheap.map((x) => x + rng.int(4, 18) * 5);
  const single = rng.int(5, 12) * 10;
  const pair = 2 * single - rng.int(1, Math.floor(single / 20)) * 10; // between one and two singles
  const offer: Product = { ...plain(o, single), offer: pair };
  const lo = cheap.reduce((x, y) => x + y, 0) + pair;
  const hi = dear.reduce((x, y) => x + y, 0) + pair;
  // A round budget (a multiple of 50c) when one fits between the cheapest and the dearest basket.
  const round = Math.ceil(lo / 50) * 50;
  const budget = round < hi ? round + rng.int(0, Math.floor((hi - 1 - round) / 50)) * 50 : lo;
  const shelf = [
    ...three.flatMap((it, i) => rng.shuffle([...units(plain(it, cheap[i]!)), ...units(dearer(it, dear[i]!))])),
    ...units(offer, 2),
  ];
  return { level, budget, list: [...three.map((item) => ({ item, qty: 1 })), { item: o, qty: 2 }], shelf };
}

/** For display: shelf units grouped by item, in list order (L1: one group per unit). */
export function rows(p: MarketPuzzle): Unit[][] {
  if (!p.list.length) return p.shelf.map((u) => [u]);
  return p.list.map((l) => p.shelf.filter((u) => u.product.item === l.item));
}
