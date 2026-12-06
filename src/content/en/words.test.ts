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
