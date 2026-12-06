import { describe, expect, it } from 'vitest';
import { words } from './words';

const lower = /^[a-z]+$/;

describe('words content: letter pond', () => {
  const { short, medium, long } = words.pond;

  it('has enough words per level, all lower-case letters', () => {
    expect(short.length).toBeGreaterThanOrEqual(8);
    expect(medium.length).toBeGreaterThanOrEqual(8);
    expect(long.length).toBeGreaterThanOrEqual(8);
    for (const w of [...short, ...medium, ...long]) expect(w.word).toMatch(lower);
  });

  it('keeps each list to its word length', () => {
    for (const w of short) expect(w.word).toHaveLength(3);
    for (const w of medium) expect(w.word.length >= 4 && w.word.length <= 5).toBe(true);
    for (const w of long) expect(w.word.length >= 6 && w.word.length <= 7).toBe(true);
  });

  it('has no duplicate words or picture ids', () => {
    const all = [...short, ...medium, ...long].map((w) => w.word);
    expect(new Set(all).size).toBe(all.length);
    const ids = [...short, ...medium].map((w) => w.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const w of [...short, ...medium]) expect(w.id).toMatch(/^[a-z-]+$/);
  });

  it('gives every long word a short clue that does not name it', () => {
    for (const w of long) {
      expect(w.clue.length).toBeGreaterThan(8);
      expect(w.clue.split(' ').length).toBeLessThanOrEqual(10);
      expect(w.clue).toMatch(/^[A-Z].*\.$/);
      expect(w.clue.toLowerCase()).not.toContain(w.word);
    }
  });
});

describe('words content: rhymes', () => {
  const { sameSpelling, mixedSpelling } = words.rhymes;
  const all = [...sameSpelling, ...mixedSpelling];

  it('has enough groups, each with at least 3 lower-case words', () => {
    expect(sameSpelling.length).toBeGreaterThanOrEqual(5);
    expect(mixedSpelling.length).toBeGreaterThanOrEqual(4);
    for (const g of all) {
      expect(g.words.length).toBeGreaterThanOrEqual(3);
      for (const w of g.words) expect(w).toMatch(lower);
    }
  });

  it('never repeats a word or a rhyme sound', () => {
    const ws = all.flatMap((g) => g.words);
    expect(new Set(ws).size).toBe(ws.length);
    const sounds = all.map((g) => g.sound);
    expect(new Set(sounds).size).toBe(sounds.length);
  });

  it('same-spelling words end with their own ending and no other group’s', () => {
    for (const g of sameSpelling)
      for (const w of g.words) {
        expect(w.endsWith(g.sound), w).toBe(true);
        for (const o of sameSpelling) if (o !== g) expect(w.endsWith(o.sound), `${w} vs ${o.sound}`).toBe(false);
      }
  });

  it('has enough pictured words for level 1, each one a word of its group', () => {
    for (const g of all) for (const w of g.pictures ?? []) expect(g.words, w).toContain(w);
    const pictured = sameSpelling.filter((g) => (g.pictures ?? []).length >= 2);
    expect(pictured.length).toBeGreaterThanOrEqual(5);
  });

  it('every mixed-spelling group has a pair spelled differently at the end', () => {
    for (const g of mixedSpelling) {
      const endings = new Set(g.words.map((w) => w.slice(-2)));
      expect(endings.size, g.sound).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('words content: sentences', () => {
  const { short, medium, long } = words.sentences;
  const count = (s: string) => s.split(' ').length;
  const bag = (s: string) =>
    s.replace(/\.$/, '').split(' ').map((w, i) => (i === 0 && w !== 'I' ? w.toLowerCase() : w)).sort().join(' ');

  it('writes every order as a plain sentence: capital, words, full stop', () => {
    for (const s of [...short, ...medium, ...long])
      for (const o of s.orders) {
        expect(o).toMatch(/^[A-Z][a-z]*( [A-Za-z]+)*\.$/);
        // No names: only the first word and "I" have capitals.
        o.split(' ').slice(1).forEach((w) => expect(w === 'I' || w === w.toLowerCase(), o).toBe(true));
      }
  });

  it('keeps each level to its length', () => {
    for (const s of short) for (const o of s.orders) expect(count(o) >= 3 && count(o) <= 4, o).toBe(true);
    for (const s of medium) for (const o of s.orders) expect(count(o) >= 5 && count(o) <= 6, o).toBe(true);
    for (const s of long) for (const o of s.orders) expect(count(o) >= 7 && count(o) <= 8, o).toBe(true);
  });

  it('every accepted order uses exactly the same words, and orders are different', () => {
    for (const s of [...short, ...medium, ...long]) {
      expect(s.orders.length).toBeGreaterThanOrEqual(1);
      for (const o of s.orders) expect(bag(o)).toBe(bag(s.orders[0]!));
      // Orders must differ even once the capital and full stop are dropped (level 3 shows no clues).
      expect(new Set(s.orders.map((o) => o.replace(/\.$/, '').toLowerCase())).size).toBe(s.orders.length);
    }
  });

  it('gives every level 1 sentence a picture', () => {
    for (const s of short) expect(s.picture, s.orders[0]).toMatch(/^[a-z-]+$/);
  });

  it('levels 1 and 2 have one order; level 3 has some sentences with two or more', () => {
    for (const s of [...short, ...medium]) expect(s.orders).toHaveLength(1);
    expect(long.filter((s) => s.orders.length > 1).length).toBeGreaterThanOrEqual(4);
  });

  it('has enough sentences and no duplicates', () => {
    for (const list of [short, medium, long]) expect(list.length).toBeGreaterThanOrEqual(8);
    const all = [...short, ...medium, ...long].flatMap((s) => s.orders);
    expect(new Set(all).size).toBe(all.length);
  });
});
