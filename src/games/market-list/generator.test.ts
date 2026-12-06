import { describe, expect, it } from 'vitest';
import { combinations, generate, isSolved, refuse, total, type MarketPuzzle, type Unit } from './generator';
import { createRng, LEVELS } from '~/lib/rng';
import { MARKET_ITEMS } from '~/content/everyday.types';

/** Put units in one by one, as the game would; returns the basket or null if one was refused. */
function play(p: MarketPuzzle, order: Unit[]): Unit[] | null {
  const basket: Unit[] = [];
  for (const u of order) {
    if (refuse(p, basket, u)) return null;
    basket.push(u);
    expect(total(basket)).toBeLessThanOrEqual(p.budget);
  }
  return basket;
}

describe('market list', () => {
  it('L1: €5, whole euros, and any run of allowed picks ends solved within budget', () => {
    for (let seed = 0; seed < 400; seed++) {
      const p = generate(1, seed);
      expect(p.budget).toBe(500);
      expect(p.list).toEqual([]);
      expect(new Set(p.shelf.map((u) => u.product.item)).size).toBe(p.shelf.length);
      for (const u of p.shelf) {
        expect(u.product.price % 100).toBe(0);
        expect(u.product.price).toBeGreaterThanOrEqual(100);
        expect(u.product.price).toBeLessThanOrEqual(300);
      }
      expect(total(p.shelf)).toBeGreaterThan(p.budget); // there is a choice to make
      const rng = createRng(seed);
      for (let run = 0; run < 5; run++) {
        const basket: Unit[] = [];
        for (;;) {
          const ok = rng.shuffle(p.shelf).filter((u) => !refuse(p, basket, u));
          if (!ok.length) break;
          basket.push(ok[0]!);
        }
        expect(total(basket)).toBeLessThanOrEqual(p.budget);
        expect(isSolved(p, basket)).toBe(true);
      }
    }
  });

  it('L2: everything on the list, one cheaper and one dearer version each, at least one way within budget', () => {
    for (let seed = 0; seed < 400; seed++) {
      const p = generate(2, seed);
      expect(p.list).toHaveLength(3);
      for (const l of p.list) {
        const versions = p.shelf.filter((u) => u.product.item === l.item);
        expect(versions).toHaveLength(2);
        const [x, y] = versions.map((u) => u.product);
        expect(x!.dear).not.toBe(y!.dear);
        const cheap = x!.dear ? y! : x!;
        const dear = x!.dear ? x! : y!;
        expect(dear.price).toBeGreaterThan(cheap.price);
      }
      for (const u of p.shelf) expect(u.product.price % 100).toBe(0);
      const all = combinations(p);
      expect(all).toHaveLength(8);
      const fit = all.filter((c) => total(c) <= p.budget);
      expect(fit.length).toBeGreaterThanOrEqual(1);
      expect(fit.length).toBeLessThan(all.length); // the dearest basket goes over: choices matter
      for (const c of fit) {
        expect(play(p, c)).not.toBeNull();
        expect(play(p, [...c].reverse())).not.toBeNull();
        expect(isSolved(p, c)).toBe(true);
      }
    }
  });

  it('L3: cents, exactly one "2 for" offer, and at least one way within budget in any order', () => {
    let withCents = 0;
    for (let seed = 0; seed < 400; seed++) {
      const p = generate(3, seed);
      const offers = [...new Set(p.shelf.filter((u) => u.product.offer).map((u) => u.product.key))];
      expect(offers).toHaveLength(1);
      const o = p.shelf.find((u) => u.product.offer)!.product;
      expect(o.offer!).toBeGreaterThan(o.price);
      expect(o.offer!).toBeLessThan(2 * o.price);
      expect(p.list.find((l) => l.item === o.item)!.qty).toBe(2);
      if (p.shelf.some((u) => u.product.price % 100 !== 0)) withCents++;
      const all = combinations(p);
      const fit = all.filter((c) => total(c) <= p.budget);
      expect(fit.length).toBeGreaterThanOrEqual(1);
      expect(fit.length).toBeLessThan(all.length);
      const rng = createRng(seed);
      for (const c of fit) {
        for (let k = 0; k < 4; k++) expect(play(p, rng.shuffle(c))).not.toBeNull();
        expect(isSolved(p, c)).toBe(true);
      }
    }
    expect(withCents).toBeGreaterThan(350);
  });

  it('applies the offer per pair', () => {
    const p = generate(3, 1);
    const offerUnits = p.shelf.filter((u) => u.product.offer);
    const o = offerUnits[0]!.product;
    expect(total(offerUnits.slice(0, 1))).toBe(o.price);
    expect(total(offerUnits)).toBe(o.offer);
  });

  it('never lets the basket go over, and never takes more than the list needs', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 200; seed++) {
        const p = generate(level, seed);
        const rng = createRng(seed + 1);
        const basket: Unit[] = [];
        for (const u of rng.shuffle(p.shelf)) if (!refuse(p, basket, u)) basket.push(u);
        expect(total(basket)).toBeLessThanOrEqual(p.budget);
        for (const l of p.list) expect(basket.filter((b) => b.product.item === l.item).length).toBeLessThanOrEqual(l.qty);
        for (const u of p.shelf) expect(MARKET_ITEMS).toContain(u.product.item);
      }
  });

  it('is deterministic', () => {
    for (const level of LEVELS) expect(generate(level, 3)).toEqual(generate(level, 3));
  });
});
