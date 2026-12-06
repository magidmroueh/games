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
