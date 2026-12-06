import { describe, it, expect } from 'vitest';
import {
  actCards,
  categorySets,
  describeCards,
  fiveCategories,
  likelyPrompts,
  quietCards,
  ratherPairs,
} from './index';

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TRAILING_PUNCT = /[.,;:!?…]$/;

function expectUniqueIds(items: readonly { id: string }[]) {
  const ids = items.map((i) => i.id);
  for (const id of ids) expect(id).toMatch(KEBAB);
  expect(new Set(ids).size).toBe(ids.length);
}

function expectUniqueText(texts: readonly string[]) {
  const lower = texts.map((t) => t.trim().toLowerCase());
  const dupes = lower.filter((t, i) => lower.indexOf(t) !== i);
  expect(dupes).toEqual([]);
}

function expectCleanText(text: string) {
  expect(text).toBe(text.trim());
  expect(text).not.toMatch(/\s{2,}/);
}

/** Rough English stem: drops common suffixes so "Teacher" -> "teach", "Camping" -> "camp". */
function stem(token: string): string {
  const t = token.toLowerCase();
  for (const suffix of ['ing', 'ers', 'er', 'ed', 'es', 's']) {
    if (t.endsWith(suffix) && t.length - suffix.length >= 3) return t.slice(0, -suffix.length);
  }
  return t;
}

const DIFFICULTIES = ['easy', 'medium', 'hard'];

describe('five-in-thirty', () => {
  it('has 60 categories with unique ids and text', () => {
    expect(fiveCategories).toHaveLength(60);
    expectUniqueIds(fiveCategories);
    expectUniqueText(fiveCategories.map((c) => c.category));
  });

  it('uses short sentence-case categories', () => {
    for (const c of fiveCategories) {
      expectCleanText(c.category);
      expect(c.category.length).toBeLessThanOrEqual(32);
      expect(c.category.charAt(0)).toBe(c.category.charAt(0).toUpperCase());
      expect(c.category).not.toMatch(TRAILING_PUNCT);
    }
  });

  it('has at least 12 unique examples per category', () => {
    for (const c of fiveCategories) {
      const unique = new Set(c.examples.map((e) => e.trim().toLowerCase()));
      expect(unique.size, c.id).toBe(c.examples.length);
      expect(unique.size, c.id).toBeGreaterThanOrEqual(12);
      for (const e of c.examples) expectCleanText(e);
    }
  });
});

describe('describe', () => {
  it('has 150 cards with unique ids and words', () => {
    expect(describeCards).toHaveLength(150);
    expectUniqueIds(describeCards);
    expectUniqueText(describeCards.map((c) => c.word));
  });

  it('has a sensible difficulty spread', () => {
    for (const c of describeCards) expect(DIFFICULTIES).toContain(c.difficulty);
    const count = (d: string) => describeCards.filter((c) => c.difficulty === d).length;
    expect(count('easy')).toBe(50);
    expect(count('medium')).toBe(60);
    expect(count('hard')).toBe(40);
  });

  it('has exactly 4 distinct banned words that do not give the word away', () => {
    for (const c of describeCards) {
      expect(c.banned, c.id).toHaveLength(4);
      const banned = c.banned.map((b) => b.trim().toLowerCase());
      expect(new Set(banned).size, c.id).toBe(4);
      const word = c.word.toLowerCase();
      const tokens = word.split(/[\s-]+/).filter((t) => t.length >= 3);
      for (const b of banned) {
        expect(b.length, c.id).toBeGreaterThan(0);
        expect(b, c.id).not.toBe(word);
        expect(b.includes(word), `${c.id}: ${b}`).toBe(false);
        for (const t of tokens) {
          expect(b.includes(t), `${c.id}: ${b}`).toBe(false);
          expect(b, `${c.id}: ${b}`).not.toBe(stem(t));
        }
      }
    }
  });
});

describe('act-it-out', () => {
  it('has 100 cards with unique ids and text', () => {
    expect(actCards).toHaveLength(100);
    expectUniqueIds(actCards);
    expectUniqueText(actCards.map((c) => c.thing));
  });

  it('uses valid kinds and difficulties, mixing all four kinds', () => {
    const kinds = ['activity', 'animal', 'job', 'object'];
    for (const c of actCards) {
      expect(kinds).toContain(c.kind);
      expect(DIFFICULTIES).toContain(c.difficulty);
      expectCleanText(c.thing);
    }
    for (const k of kinds)
      expect(actCards.filter((c) => c.kind === k).length).toBeGreaterThanOrEqual(10);
    const count = (d: string) => actCards.filter((c) => c.difficulty === d).length;
    expect(count('easy')).toBe(35);
    expect(count('medium')).toBe(40);
    expect(count('hard')).toBe(25);
  });
});

describe('most-likely-to', () => {
  it('has 80 prompts with unique ids and text', () => {
    expect(likelyPrompts).toHaveLength(80);
    expectUniqueIds(likelyPrompts);
    expectUniqueText(likelyPrompts.map((p) => p.text));
  });

  it('starts lower-case with no trailing punctuation', () => {
    for (const p of likelyPrompts) {
      expectCleanText(p.text);
      expect(p.text, p.id).toMatch(/^[a-z]/);
      expect(p.text, p.id).not.toMatch(TRAILING_PUNCT);
    }
  });
});

describe('would-you-rather', () => {
  it('has 60 pairs with unique ids and options', () => {
    expect(ratherPairs).toHaveLength(60);
    expectUniqueIds(ratherPairs);
    expectUniqueText(ratherPairs.map((p) => `${p.a} | ${p.b}`));
    expectUniqueText(ratherPairs.flatMap((p) => [p.a, p.b]));
  });

  it('uses short lower-case options with no trailing punctuation', () => {
    for (const p of ratherPairs) {
      for (const o of [p.a, p.b]) {
        expectCleanText(o);
        expect(o, p.id).toMatch(/^[a-z0-9]/);
        expect(o, p.id).not.toMatch(TRAILING_PUNCT);
        expect(o.length, p.id).toBeLessThanOrEqual(70);
      }
      expect(p.a.toLowerCase()).not.toBe(p.b.toLowerCase());
    }
  });
});

describe('quiet-questions', () => {
  it('has 90 cards, 30 per depth, with unique ids and text', () => {
    expect(quietCards).toHaveLength(90);
    expectUniqueIds(quietCards);
    expectUniqueText(quietCards.map((c) => c.text));
    for (const d of ['light', 'warm', 'deep']) {
      expect(quietCards.filter((c) => c.depth === d)).toHaveLength(30);
    }
    for (const c of quietCards) expect(['light', 'warm', 'deep']).toContain(c.depth);
  });

  it('uses full questions of a sensible length', () => {
    for (const c of quietCards) {
      expectCleanText(c.text);
      expect(c.text, c.id).toMatch(/^[A-Z]/);
      expect(c.text.endsWith('?'), c.id).toBe(true);
      expect(c.text.length, c.id).toBeLessThanOrEqual(110);
    }
  });
});

describe('city-country-river', () => {
  it('has 20 unique sets of 5 categories', () => {
    expect(categorySets).toHaveLength(20);
    expectUniqueIds(categorySets);
    expectUniqueText(categorySets.map((s) => s.categories.join('|')));
  });

  it('starts with the classic set', () => {
    expect(categorySets[0]?.categories).toEqual(['City', 'Country', 'River', 'Name', 'Animal']);
  });

  it('uses short, distinct category names', () => {
    for (const s of categorySets) {
      expect(s.categories, s.id).toHaveLength(5);
      expectUniqueText(s.categories);
      for (const c of s.categories) {
        expectCleanText(c);
        expect(c.length, s.id).toBeLessThanOrEqual(24);
        expect(c.charAt(0)).toBe(c.charAt(0).toUpperCase());
        expect(c).not.toMatch(TRAILING_PUNCT);
      }
    }
  });
});
