import { describe, expect, it } from 'vitest';
import { feelings } from './feelings';
import { BASIC_FEELINGS, FEELINGS, SCENE_ICONS } from '../feelings.types';

describe('feelings content', () => {
  const all = feelings.situations;

  it('names every feeling once', () => {
    expect(Object.keys(feelings.feelingNames).sort()).toEqual([...FEELINGS].sort());
    const names = Object.values(feelings.feelingNames);
    expect(new Set(names).size).toBe(names.length);
    for (const n of names) expect(n.length).toBeGreaterThan(0);
  });

  it('has unique situations with short single sentences and known pictures', () => {
    expect(new Set(all.map((s) => s.id)).size).toBe(all.length);
    expect(new Set(all.map((s) => s.text)).size).toBe(all.length);
    for (const s of all) {
      expect(s.text.length).toBeGreaterThan(10);
      expect(s.text.length).toBeLessThanOrEqual(90);
      expect(s.text).toMatch(/[.!]$/);
      // one sentence: no full stop before the end
      expect(s.text.slice(0, -1)).not.toMatch(/[.!?] /);
      expect(SCENE_ICONS).toContain(s.icon);
    }
  });

  it("lists only real feelings as answers, with no repeats", () => {
    for (const s of all) {
      expect(s.accept.length).toBeGreaterThan(0);
      expect(new Set(s.accept).size).toBe(s.accept.length);
      for (const f of s.accept) expect(FEELINGS).toContain(f);
    }
  });

  it('gives each level enough fitting situations', () => {
    const at = (l: number) => all.filter((s) => s.level === l);
    expect(at(1).length).toBeGreaterThanOrEqual(10);
    expect(at(2).length).toBeGreaterThanOrEqual(10);
    expect(at(3).length).toBeGreaterThanOrEqual(10);
    // Level 1 shows only the four basic faces, so one of them must fit.
    for (const s of at(1)) expect(s.accept.some((f) => (BASIC_FEELINGS as readonly string[]).includes(f))).toBe(true);
    // Level 2 needs three faces that don't fit.
    for (const s of at(2)) expect(FEELINGS.length - s.accept.length).toBeGreaterThanOrEqual(3);
    // Level 3 needs two that fit and two that don't.
    for (const s of at(3)) {
      expect(s.accept.length).toBeGreaterThanOrEqual(2);
      expect(FEELINGS.length - s.accept.length).toBeGreaterThanOrEqual(2);
    }
    // Every feeling is the answer somewhere at level 2.
    for (const f of FEELINGS) expect(at(2).some((s) => s.accept.includes(f))).toBe(true);
  });
});
