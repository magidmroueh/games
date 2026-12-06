import { describe, expect, it } from 'vitest';
import { GRID, generate, matches, sameOrder, viewFrom, type Placed } from './generator';
import { LEVELS } from '~/lib/rng';

describe("bird's-eye view", () => {
  it('exactly one choice matches, and the choices are all different', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 600; seed++) {
        const p = generate(level, seed);
        expect(p.options).toHaveLength(3);
        const hits = p.options.filter((o) => matches(p, level, o));
        expect(hits).toHaveLength(1);
        expect(matches(p, level, p.options[p.answer]!)).toBe(true);
        for (let i = 0; i < 3; i++)
          for (let j = i + 1; j < 3; j++) expect(sameOrder(p.options[i]!, p.options[j]!)).toBe(false);
        for (const o of p.options) expect(new Set(o).size).toBe(o.length);
      }
  });

  it('follows the level rules', () => {
    for (let seed = 0; seed < 300; seed++) {
      const a = generate(1, seed);
      expect(a.mode).toBe('pick-map');
      if (a.mode === 'pick-map') {
        expect(a.scene).toHaveLength(2);
        // At L1 a wrong map always shows something that is not in the picture.
        a.options.forEach((o, i) => i !== a.answer && expect(o.some((x) => !a.scene.includes(x))).toBe(true));
      }
      const b = generate(2, seed);
      expect(b.mode).toBe('pick-map');
      if (b.mode === 'pick-map') {
        expect(b.scene).toHaveLength(4);
        // At L2 every map has the same four things, so only left and right tell them apart.
        for (const o of b.options) expect([...o].sort()).toEqual([...b.scene].sort());
      }
      const c = generate(3, seed);
      expect(c.mode).toBe('pick-view');
      if (c.mode === 'pick-view') {
        expect(c.map).toHaveLength(4);
        expect(new Set(c.map.map((x) => x.col)).size).toBe(4);
        expect(new Set(c.map.map((x) => x.row)).size).toBe(4);
        for (const x of c.map) expect(x.col < GRID && x.row < GRID).toBe(true);
      }
    }
  });

  it('views from opposite sides are mirror images', () => {
    const map: Placed[] = [
      { id: 'tree', col: 0, row: 2 },
      { id: 'house', col: 1, row: 0 },
      { id: 'car', col: 3, row: 1 },
    ];
    expect(viewFrom(map, 'S')).toEqual(['tree', 'house', 'car']);
    expect(viewFrom(map, 'N')).toEqual(['car', 'house', 'tree']);
    expect(viewFrom(map, 'W')).toEqual(['house', 'car', 'tree']);
    expect(viewFrom(map, 'E')).toEqual(['tree', 'car', 'house']);
  });

  it('is deterministic', () => {
    expect(generate(3, 5)).toEqual(generate(3, 5));
  });
});
