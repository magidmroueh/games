import { describe, expect, it } from 'vitest';
import {
  addPicture, cellName, cleanPictures, COLOURS, emptyCells, generate, isSolved, MAX_RUNS, paintCell, runsOf, SAVED_MAX, SIZE, totalRuns,
} from './generator';
import { PICTURES } from './pictures';
import { PALETTE } from './palette';
import { LEVELS } from '~/lib/rng';

describe('pixel quilt', () => {
  it('every picture in the data set is square, the right size and uses only its colour slots', () => {
    const slotsFor = { 6: 'ab', 8: 'abcd', 10: 'abc' } as const;
    for (const p of PICTURES) {
      expect(p.rows).toHaveLength(p.size);
      for (const row of p.rows) {
        expect(row).toHaveLength(p.size);
        expect(row).toMatch(/^[.abcd]+$/);
      }
      const used = new Set(p.rows.join('').replace(/\./g, ''));
      expect([...used].sort().join('')).toBe(slotsFor[p.size]);
    }
    for (const n of [6, 8, 10]) expect(PICTURES.filter((p) => p.size === n).length).toBeGreaterThanOrEqual(5);
    const keys = PICTURES.map((p) => p.rows.join('/'));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('every target fits the grid, uses only the palette, uses every palette colour, and can be painted', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        expect(p.n).toBe(SIZE[level]);
        expect(p.target).toHaveLength(p.n * p.n);
        expect(p.colours).toHaveLength(COLOURS[level]);
        expect(new Set(p.colours).size).toBe(p.colours.length);
        for (const v of p.colours) {
          expect(v).toBeGreaterThanOrEqual(1);
          expect(v).toBeLessThanOrEqual(PALETTE.length);
          expect(p.target).toContain(v);
        }
        for (const v of p.target) expect(v === 0 || p.colours.includes(v)).toBe(true);
        // Paint every target square with its colour: solved, and not solved before.
        let cells = emptyCells(p.n);
        expect(isSolved(p, cells)).toBe(false);
        p.target.forEach((v, i) => (cells = paintCell(cells, i, v)));
        expect(isSolved(p, cells)).toBe(true);
        if (level === 3) expect(totalRuns(p)).toBeLessThanOrEqual(MAX_RUNS);
      }
  });

  it('mixes data-set pictures and quilt blocks, and quilt blocks are symmetric', () => {
    const sources = new Set<string>();
    for (let seed = 0; seed < 200; seed++) {
      const p = generate(2, seed);
      sources.add(p.source);
      if (p.source !== 'quilt') continue;
      const at = (r: number, c: number) => p.target[r * p.n + c];
      for (let r = 0; r < p.n; r++)
        for (let c = 0; c < p.n; c++) {
          expect(at(r, c)).toBe(at(r, p.n - 1 - c));
          expect(at(r, c)).toBe(at(p.n - 1 - r, c));
          expect(at(r, c)).toBe(at(c, r));
        }
    }
    expect(sources).toEqual(new Set(['picture', 'quilt']));
  });

  it('the L3 coordinate list covers exactly the squares of each colour', () => {
    for (let seed = 0; seed < 200; seed++) {
      const p = generate(3, seed);
      const rebuilt = emptyCells(p.n);
      for (const v of p.colours)
        for (const run of runsOf(p.target, p.n, v)) for (let c = run.c0; c <= run.c1; c++) rebuilt[run.r * p.n + c] = v;
      expect(rebuilt).toEqual(p.target);
    }
    expect(cellName(0, 0)).toBe('A1');
    expect(cellName(9, 9)).toBe('J10');
  });

  it('keeps at most 12 saved pictures, newest first, ignores blank ones and cleans bad data', () => {
    const one = paintCell(emptyCells(6), 3, 2);
    let list = addPicture([], 6, emptyCells(6), 1);
    expect(list).toHaveLength(0);
    for (let i = 0; i < 15; i++) list = addPicture(list, 6, one, i);
    expect(list).toHaveLength(SAVED_MAX);
    expect(list[0]!.id).toBe(14);
    expect(cleanPictures(null)).toEqual([]);
    expect(cleanPictures('x')).toEqual([]);
    const good = { id: 5, n: 6, cells: one };
    expect(cleanPictures([
      good, { ...good }, // duplicate id
      { id: 6, n: 7, cells: one }, // bad size
      { id: 7, n: 6, cells: one.slice(1) }, // wrong length
      { id: 8, n: 6, cells: one.map((v) => (v ? 99 : v)) }, // not a palette colour
      { id: 9, n: 6, cells: emptyCells(6) }, // blank
      { n: 6, cells: paintCell(one, 0, 1) }, // no id: still kept
      'nope', null,
    ])).toEqual([good, { id: 1, n: 6, cells: paintCell(one, 0, 1) }]);
    expect(cleanPictures(Array.from({ length: 20 }, (_, i) => ({ id: i, n: 6, cells: one })))).toHaveLength(SAVED_MAX);
  });
});
