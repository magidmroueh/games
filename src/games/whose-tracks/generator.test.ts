import { describe, expect, it } from 'vitest';
import { animalOf, generate, isRight, trail, TRAIL_H, TRAIL_W } from './generator';
import { ANIMAL_IDS, CLUE_IDS, PRINT_PX, TREE_IDS } from './art';
import { content } from '~/content';
import { LEVELS } from '~/lib/rng';

const { tracks, trees } = content.nature;
const printKey = (id: string) => JSON.stringify(animalOf(id as never).print);

describe('whose tracks', () => {
  it('draws every animal, tree, leaf and seed in the data', () => {
    expect([...ANIMAL_IDS].sort()).toEqual(tracks.animals.map((a) => a.id).sort());
    expect([...TREE_IDS].sort()).toEqual(trees.map((t) => t.id).sort());
    expect([...CLUE_IDS].sort()).toEqual(trees.map((t) => t.id).sort());
  });

  it('every puzzle has three different choices and exactly one correct one', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 400; seed++) {
        const p = generate(level, seed);
        expect(p.choices).toHaveLength(3);
        expect(new Set(p.choices).size).toBe(3);
        expect(p.choices.filter((c) => isRight(p, c))).toEqual([p.answer]);
        if (p.kind === 'tracks') {
          // The print is drawn from the answer's data, and no other choice has the same print.
          const key = printKey(p.answer);
          expect(p.choices.filter((c) => printKey(c) === key)).toEqual([p.answer]);
        }
      }
  });

  it('L1 uses duck, cat and deer; L2 dog, fox and cat; L3 trees with a leaf or a seed', () => {
    const answers = { 1: new Set<string>(), 2: new Set<string>(), 3: new Set<string>() };
    const clues = new Set<string>();
    for (let seed = 0; seed < 300; seed++) {
      const a = generate(1, seed);
      expect(a.kind).toBe('tracks');
      expect([...a.choices].sort()).toEqual(['cat', 'deer', 'duck']);
      answers[1].add(a.answer);
      const b = generate(2, seed);
      expect([...b.choices].sort()).toEqual(['cat', 'dog', 'fox']);
      answers[2].add(b.answer);
      const c = generate(3, seed);
      if (c.kind !== 'tree') throw new Error('L3 is trees');
      answers[3].add(c.answer);
      clues.add(c.clue);
      for (const ch of c.choices) expect(trees.map((t) => t.id)).toContain(ch);
    }
    expect(answers[1].size).toBe(3);
    expect(answers[2].size).toBe(3);
    expect(answers[3].size).toBe(5);
    expect([...clues].sort()).toEqual(['leaf', 'seed']);
  });

  it('keeps every trail inside its box', () => {
    for (const a of tracks.animals)
      for (let seed = 0; seed < 200; seed++)
        for (const s of trail(a.id, seed)) {
          const half = PRINT_PX[a.id] / 2 + 2;
          expect(s.x - half).toBeGreaterThanOrEqual(0);
          expect(s.x + half).toBeLessThanOrEqual(TRAIL_W);
          expect(s.y - half).toBeGreaterThanOrEqual(0);
          expect(s.y + half).toBeLessThanOrEqual(TRAIL_H);
        }
  });

  it('draws bigger prints for bigger feet', () => {
    const order = [...tracks.animals].sort((a, b) => a.print.lengthCm - b.print.lengthCm).map((a) => a.id);
    expect(PRINT_PX[order[0]!]).toBeLessThan(PRINT_PX[order[order.length - 1]!]);
    expect(PRINT_PX.cat).toBeLessThan(PRINT_PX.fox);
    expect(PRINT_PX.fox).toBeLessThan(PRINT_PX.dog);
  });
});
