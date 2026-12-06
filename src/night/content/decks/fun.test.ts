import { describe, it, expect } from 'vitest';
import { funFacts, movieRiddles } from './index';

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Short words a clue may share with a title without giving it away. */
const IGNORED_TITLE_WORDS = new Set(['the', 'and', 'with', 'from', 'that', 'this', 'into', 'some']);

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

function words(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 0);
}

describe('movie riddles', () => {
  it('has 70 riddles with unique kebab-case ids and unique clues', () => {
    expect(movieRiddles).toHaveLength(70);
    expectUniqueIds(movieRiddles);
    for (const r of movieRiddles) expect(r.id).toMatch(/^movie-/);
    expectUniqueText(movieRiddles.map((r) => r.clue));
    expectUniqueText(movieRiddles.map((r) => r.title));
  });

  it('keeps clues short and clean', () => {
    for (const r of movieRiddles) {
      expectCleanText(r.clue);
      expectCleanText(r.title);
      expect(r.clue.length, r.id).toBeLessThanOrEqual(140);
      expect(r.clue, r.id).toMatch(/[.!?]$/);
      expect(r.title.length, r.id).toBeGreaterThan(0);
    }
  });

  it('has plausible release years', () => {
    for (const r of movieRiddles) {
      expect(Number.isInteger(r.year), r.id).toBe(true);
      expect(r.year, r.id).toBeGreaterThanOrEqual(1920);
      expect(r.year, r.id).toBeLessThanOrEqual(2025);
    }
  });

  it('never gives away a title word of four or more letters', () => {
    for (const r of movieRiddles) {
      const clueWords = new Set(words(r.clue));
      const titleWords = words(r.title).filter((w) => w.length >= 4 && !IGNORED_TITLE_WORDS.has(w));
      for (const w of titleWords) {
        const singular = w.endsWith('s') ? w.slice(0, -1) : w;
        expect(clueWords.has(w), `${r.id}: ${w}`).toBe(false);
        expect(clueWords.has(singular), `${r.id}: ${singular}`).toBe(false);
        expect(clueWords.has(`${w}s`), `${r.id}: ${w}s`).toBe(false);
      }
    }
  });
});

describe('fun facts', () => {
  it('has 70 facts with unique kebab-case ids and unique text', () => {
    expect(funFacts).toHaveLength(70);
    expectUniqueIds(funFacts);
    for (const f of funFacts) expect(f.id).toMatch(/^fact-/);
    expectUniqueText(funFacts.map((f) => f.fact));
  });

  it('keeps facts short, clean, and ending with a full stop', () => {
    for (const f of funFacts) {
      expectCleanText(f.fact);
      expect(f.fact.length, f.id).toBeLessThanOrEqual(160);
      expect(f.fact, f.id).toMatch(/\.$/);
    }
  });
});
