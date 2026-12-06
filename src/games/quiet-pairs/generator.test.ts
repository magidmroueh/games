import { describe, expect, it } from 'vitest';
import { CARD_COUNT, dotPattern, faceKey, generate, isPair, MAX_DOTS, relation } from './generator';
import { ANIMAL_ART, THING_ART } from './art';
import { content } from '~/content';
import { LEVELS } from '~/lib/rng';

describe('quiet pairs', () => {
  it('every deal is made of complete pairs and can be cleared', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 400; seed++) {
        const p = generate(level, seed);
        expect(p.cards).toHaveLength(CARD_COUNT[level]);
        const byPair = new Map<number, number[]>();
        p.cards.forEach((c, i) => byPair.set(c.pair, [...(byPair.get(c.pair) ?? []), i]));
        expect(byPair.size).toBe(CARD_COUNT[level] / 2);
        // A perfect player turns each pair over once and clears the board.
        const matched = new Set<number>();
        for (const [a, b] of byPair.values()) {
          expect(b).toBeDefined();
          expect(isPair(p, a!, b!)).toBe(true);
          matched.add(a!).add(b!);
        }
        expect(matched.size).toBe(p.cards.length);
      }
  });

  it('only the two cards of a pair belong together, so there is never a second way to match', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 400; seed++) {
        const p = generate(level, seed);
        const keys = p.cards.map((c) => faceKey(c.face));
        for (let i = 0; i < p.cards.length; i++)
          for (let j = i + 1; j < p.cards.length; j++) {
            const same = p.cards[i]!.pair === p.cards[j]!.pair;
            expect(relation(p.cards[i]!.face, p.cards[j]!.face) !== null).toBe(same);
            // Levels 1–2: pairs are identical. Level 3: pairs are related but never identical.
            if (same) expect(keys[i] === keys[j]).toBe(level < 3);
            else expect(keys[i]).not.toBe(keys[j]);
          }
      }
  });

  it('level 3 mixes animals with their young and numbers with dot patterns', () => {
    for (let seed = 0; seed < 400; seed++) {
      const p = generate(3, seed);
      expect(p.related).toBe(true);
      const kinds = new Set(p.cards.map((c) => c.face.kind));
      expect(kinds).toEqual(new Set(['animal', 'number', 'dots']));
      for (const c of p.cards) if (c.face.kind === 'number' || c.face.kind === 'dots') expect(c.face.n).toBeLessThanOrEqual(MAX_DOTS);
    }
  });

  it('dot patterns show the right number of distinct dots', () => {
    for (let n = 1; n <= MAX_DOTS; n++) {
      const d = dotPattern(n);
      expect(d).toHaveLength(n);
      expect(new Set(d.map(([x, y]) => `${x},${y}`)).size).toBe(n);
    }
  });

  it('is deterministic', () => {
    expect(generate(3, 7)).toEqual(generate(3, 7));
  });
});

describe('memory content for pairs', () => {
  it('has unique names and a picture for every card', () => {
    const things = content.memory.pairThings;
    expect(things.length).toBeGreaterThanOrEqual(CARD_COUNT[2] / 2);
    expect(new Set(things.map((t) => t.id)).size).toBe(things.length);
    expect(new Set(things.map((t) => t.name)).size).toBe(things.length);
    for (const t of things) {
      expect(t.name.trim()).not.toBe('');
      expect(THING_ART[t.id]).toBeTypeOf('function');
    }
    const animals = content.memory.animals;
    expect(animals.length).toBeGreaterThanOrEqual(5);
    const words = animals.flatMap((a) => [a.name, a.young]);
    expect(new Set(words).size).toBe(words.length);
    expect(new Set(animals.map((a) => a.id)).size).toBe(animals.length);
    for (const a of animals) {
      expect(a.name.trim()).not.toBe('');
      expect(a.young.trim()).not.toBe('');
      expect(a.young).not.toBe(a.name);
      expect(ANIMAL_ART[a.id]).toBeTypeOf('function');
    }
  });
});
