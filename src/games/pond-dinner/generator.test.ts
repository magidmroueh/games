import { describe, expect, it } from 'vitest';
import { eats, effect, fits, generate, isBuilt, isValidChain, livingOf, questionsFor, webLinks, webMembers, type Slot } from './generator';
import { PICTURE_IDS } from './art';
import { content } from '~/content';
import { createRng, LEVELS } from '~/lib/rng';
import type { LivingId } from '~/content/nature.types';

const { food } = content.nature;

/** Every order of the items. */
function permutations<T>(xs: T[]): T[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((rest) => [x, ...rest]));
}

describe('pond dinner', () => {
  it('has a picture for every living thing', () => {
    expect([...PICTURE_IDS].sort()).toEqual(food.living.map((l) => l.id).sort());
  });

  it('every chain is valid against the data, and its order is the only valid one', () => {
    for (const [chains, length] of [[food.short, 3], [food.long, 4]] as const)
      for (const chain of chains) {
        expect(chain).toHaveLength(length);
        expect(isValidChain(chain)).toBe(true);
        expect(livingOf(chain[0]!).kind).toBe('plant');
        for (const id of chain.slice(1)) expect(livingOf(id).kind).toBe('animal');
        const valid = permutations([...chain]).filter(isValidChain);
        expect(valid).toEqual([chain]);
      }
  });

  it('every web is two plant-and-eater chains feeding one shared animal, all links in the data', () => {
    for (const w of food.webs) {
      const members = webMembers(w);
      expect(new Set(members).size).toBe(6);
      for (const [eater, eaten] of webLinks(w)) expect(eats(eater, eaten)).toBe(true);
      // Both full chains through the shared animal are valid food chains.
      for (const arm of w.arms) expect(isValidChain([...arm, ...w.tail])).toBe(true);
      // The arms can't be told apart by order alone, but nothing else in the web links up differently.
      for (const arm of w.arms) {
        expect(eats(arm[1], w.arms[0][0] === arm[0] ? w.arms[1][0] : w.arms[0][0])).toBe(false);
        expect(eats(w.tail[1], arm[1])).toBe(false);
      }
    }
  });

  it('L3 answers follow from the web: fewer predators means more prey', () => {
    for (const w of food.webs) {
      const links = webLinks(w);
      const qs = questionsFor(w);
      expect(qs.some((q) => q.answer === 'more')).toBe(true);
      for (const q of qs) {
        expect(livingOf(q.gone).kind).toBe('animal');
        expect(livingOf(q.asked).kind).toBe('animal');
        if (q.answer === 'more') {
          // The animal that left was the only one here eating the asked animal.
          expect(links.filter(([, b]) => b === q.asked).map(([a]) => a)).toEqual([q.gone]);
        } else {
          expect(q.answer).toBe('fewer');
          // The animal that left was the only food here for the asked animal.
          expect(links.filter(([a]) => a === q.asked).map(([, b]) => b)).toEqual([q.gone]);
        }
      }
    }
    // The example from the brief: if the frogs leave, there are more flies.
    const frogs = food.webs.find((w) => w.tail[0] === 'frog')!;
    expect(effect(frogs, 'frog', 'fly')).toBe('more');
    expect(effect(frogs, 'frog', 'grasshopper')).toBe('more');
    // Frogs still have flies to eat, so the web alone doesn't say what grasshoppers leaving does to frogs.
    expect(effect(frogs, 'grasshopper', 'frog')).toBeNull();
  });

  it('every puzzle can be built by filling places in any order, and only right placements are accepted', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 200; seed++) {
        const p = generate(level, seed);
        expect(p.kind).toBe(level === 3 ? 'web' : 'chain');
        expect(p.slots).toHaveLength(level === 1 ? 3 : level === 2 ? 4 : 6);
        expect([...p.tray].sort()).toEqual([...p.solutions[0]!.values()].sort());
        if (p.chain) {
          expect(isValidChain(p.chain)).toBe(true);
          expect(p.chain).toHaveLength(level === 1 ? 3 : 4);
        }
        const rng = createRng(seed);
        const sol = rng.pick(p.solutions);
        const placed = new Map<Slot, LivingId>();
        for (const slot of rng.shuffle(p.slots)) {
          for (const other of p.tray)
            if (!placed.has(slot) && ![...placed.values()].includes(other)) {
              // Any accepted placement must keep the board solvable.
              if (fits(p, placed, slot, other)) {
                const next = new Map(placed).set(slot, other);
                expect(p.solutions.some((s) => [...next].every(([k, v]) => s.get(k) === v))).toBe(true);
              }
            }
          expect(fits(p, placed, slot, sol.get(slot)!)).toBe(true);
          placed.set(slot, sol.get(slot)!);
        }
        expect(isBuilt(p, placed)).toBe(true);
        if (level === 3) {
          const q = p.question!;
          expect(q).toBeTruthy();
          expect(effect(p.web!, q.gone, q.asked)).toBe(q.answer);
          expect(webMembers(p.web!)).toContain(q.gone);
          expect(webMembers(p.web!)).toContain(q.asked);
        } else expect(p.question).toBeNull();
      }
  });

  it('asks the frogs-and-flies question and both kinds of answer across seeds', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 400; seed++) {
      const q = generate(3, seed).question!;
      seen.add(q.answer);
      seen.add(`${q.gone}>${q.asked}`);
    }
    expect(seen.has('more')).toBe(true);
    expect(seen.has('fewer')).toBe(true);
    expect(seen.has('frog>fly')).toBe(true);
  });
});
