import { describe, expect, it } from 'vitest';
import { applyChanges, changeAt, colourSwapOk, generate, LEVEL, targetsOf, viewAt, type ChangedPuzzle } from './generator';
import { THING_ART, COLOUR_FILL } from './art';
import { content } from '~/content';
import { LEVELS } from '~/lib/rng';

const slotsOf = (p: ChangedPuzzle) => Array.from({ length: p.cols * p.rows }, (_, i) => i);

describe('what changed', () => {
  it('builds each level with the right objects and changes', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        const L = LEVEL[level];
        expect(p.before).toHaveLength(L.objects);
        expect(p.changes).toHaveLength(L.changes);
        for (const c of p.changes) expect(L.types).toContain(c.type);
        // One object per spot, every spot on the board, and no two objects of the same kind.
        expect(new Set(p.before.map((o) => o.slot)).size).toBe(L.objects);
        expect(new Set(p.after.map((o) => o.slot)).size).toBe(p.after.length);
        for (const o of p.after) expect(o.slot).toBeLessThan(p.cols * p.rows);
        expect(new Set(p.before.map((o) => o.kind)).size).toBe(L.objects);
        // Each change is on a different object.
        expect(new Set(p.changes.map((c) => c.obj)).size).toBe(L.changes);
      }
  });

  it('the changes are real: the scene after is exactly the scene before with the changes made', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        expect(p.after).toEqual(applyChanges(p.before, p.changes));
        const changed = new Set(p.changes.map((c) => c.obj));
        // Every object not named in a change is untouched.
        for (const o of p.before) if (!changed.has(o.id)) expect(p.after.find((x) => x.id === o.id)).toEqual(o);
        for (const c of p.changes) {
          const was = p.before.find((o) => o.id === c.obj)!;
          const now = p.after.find((o) => o.id === c.obj);
          if (c.type === 'gone') {
            expect(now).toBeUndefined();
            expect(c.slot).toBe(was.slot);
          } else if (c.type === 'colour') {
            expect(now!.slot).toBe(was.slot);
            expect(now!.colour).not.toBe(was.colour);
            expect(colourSwapOk(was.colour, now!.colour)).toBe(true);
          } else {
            expect(c.from).toBe(was.slot);
            expect(now!.slot).toBe(c.to);
            expect(now!.colour).toBe(was.colour);
            expect(p.before.some((o) => o.slot === c.to)).toBe(false);
          }
        }
      }
  });

  it('the changes are identifiable: exactly the tap targets look different, and each finds one change', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        const targets = p.changes.flatMap(targetsOf);
        expect(new Set(targets).size).toBe(targets.length);
        for (const s of slotsOf(p)) {
          const differs = viewAt(p.before, s) !== viewAt(p.after, s);
          expect(differs).toBe(targets.includes(s));
          expect(changeAt(p, s) >= 0).toBe(differs);
        }
        for (const [i, c] of p.changes.entries()) {
          if (c.type === 'gone') {
            // Tap where it was: that spot is now empty.
            expect(viewAt(p.after, c.slot)).toBe('');
            expect(changeAt(p, c.slot)).toBe(i);
          }
          if (c.type === 'move') {
            // The object itself, in its new spot, is the answer.
            const now = p.after.find((o) => o.id === c.obj)!;
            expect(changeAt(p, now.slot)).toBe(i);
          }
          if (c.type === 'colour') expect(changeAt(p, c.slot)).toBe(i);
        }
      }
  });

  it('level 2 uses both colour changes and moves; level 3 uses all three kinds', () => {
    const seen = { 2: new Set<string>(), 3: new Set<string>() };
    for (let seed = 0; seed < 200; seed++) {
      for (const c of generate(2, seed).changes) seen[2].add(c.type);
      for (const c of generate(3, seed).changes) seen[3].add(c.type);
    }
    expect(seen[2]).toEqual(new Set(['colour', 'move']));
    expect(seen[3]).toEqual(new Set(['gone', 'colour', 'move']));
  });

  it('is deterministic', () => {
    expect(generate(3, 9)).toEqual(generate(3, 9));
  });
});

describe('memory content for the scene', () => {
  it('has unique names, enough objects and a picture and fill for each', () => {
    const things = content.memory.sceneThings;
    expect(things.length).toBeGreaterThanOrEqual(LEVEL[3].objects);
    expect(new Set(things.map((t) => t.id)).size).toBe(things.length);
    expect(new Set(things.map((t) => t.name)).size).toBe(things.length);
    for (const t of things) {
      expect(t.name.trim()).not.toBe('');
      expect(THING_ART[t.id]).toBeTypeOf('function');
    }
    const colours = content.memory.colours;
    expect(new Set(colours.map((c) => c.id)).size).toBe(colours.length);
    expect(new Set(colours.map((c) => c.name)).size).toBe(colours.length);
    for (const c of colours) {
      expect(c.name.trim()).not.toBe('');
      expect(COLOUR_FILL[c.id]).toMatch(/^#[0-9a-f]{6}$/);
      // Every colour can change to at least two others.
      expect(colours.filter((d) => colourSwapOk(c.id, d.id)).length).toBeGreaterThanOrEqual(2);
    }
  });
});
