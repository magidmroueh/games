import { describe, expect, it } from 'vitest';
import {
  addDesign, applyMatrix, cleanDesigns, emptyTile, MODES, N, paint, SAVED_MAX, sourceCell, tileMatrix, TILES, type Cell, type Mode, type Tile,
} from './generator';

const W = N * TILES;
/** Which tile cell shows at each wallpaper cell. */
const wallpaper = (mode: Mode) =>
  Array.from({ length: W }, (_, y) =>
    Array.from({ length: W }, (_, x) => sourceCell(mode, Math.floor(x / N), Math.floor(y / N), y % N, x % N).join(',')),
  );

describe('pattern tiles', () => {
  it('each copy of the tile lands in its own square of the wallpaper, and every cell is shown once per copy', () => {
    for (const mode of MODES)
      for (let ty = 0; ty < TILES; ty++)
        for (let tx = 0; tx < TILES; tx++) {
          const m = tileMatrix(mode, tx, ty, N);
          const seen = new Set<string>();
          for (let r = 0; r < N; r++)
            for (let c = 0; c < N; c++) {
              const [x, y] = applyMatrix(m, c + 0.5, r + 0.5);
              expect(x).toBeGreaterThan(tx * N);
              expect(x).toBeLessThan((tx + 1) * N);
              expect(y).toBeGreaterThan(ty * N);
              expect(y).toBeLessThan((ty + 1) * N);
              // sourceCell inverts the matrix.
              expect(sourceCell(mode, tx, ty, Math.floor(y) - ty * N, Math.floor(x) - tx * N)).toEqual([r, c]);
              seen.add(`${x},${y}`);
            }
          expect(seen.size).toBe(N * N);
        }
  });

  it('plain repeat copies the tile unchanged', () => {
    const w = wallpaper('plain');
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) expect(w[y]![x]).toBe(`${y % N},${x % N}`);
  });

  it('mirrored repeat reflects across every tile edge', () => {
    const w = wallpaper('mirror');
    for (let y = 0; y < W; y++)
      for (let x = 0; x < W; x++) {
        const edgeX = (Math.floor(x / N) + 1) * N; // the right edge of this copy
        const mx = 2 * edgeX - 1 - x;
        if (mx < W) expect(w[y]![mx]).toBe(w[y]![x]);
        const edgeY = (Math.floor(y / N) + 1) * N;
        const my = 2 * edgeY - 1 - y;
        if (my < W) expect(w[my]![x]).toBe(w[y]![x]);
      }
    expect(w[0]![0]).toBe('0,0');
    expect(w[0]![N]).toBe(`0,${N - 1}`);
  });

  it('quarter-turn repeat looks the same after a quarter turn around each 2 × 2 block', () => {
    const w = wallpaper('turn');
    const S = 2 * N;
    for (let by = 0; by < W; by += S)
      for (let bx = 0; bx < W; bx += S)
        for (let y = 0; y < S; y++)
          for (let x = 0; x < S; x++) {
            // Turning the block a quarter moves cell (x, y) to (S-1-y, x); the cell found there
            // comes from the same tile cell, so the picture is unchanged.
            expect(w[by + x]![bx + S - 1 - y]).toBe(w[by + y]![bx + x]);
          }
    // It is not the same as a plain repeat.
    expect(w).not.toEqual(wallpaper('plain'));
  });

  it('paints and erases cells without touching others', () => {
    const dot: Cell = [1, 2, 0];
    let t = paint(emptyTile(), 5, dot);
    expect(t[5]).toEqual(dot);
    expect(t.filter(Boolean)).toHaveLength(1);
    expect(paint(t, 5, [1, 2, 0])).toBe(t);
    t = paint(t, 5, null);
    expect(t).toEqual(emptyTile());
  });

  it('keeps at most 12 designs, newest first, ignores blank tiles and cleans bad data', () => {
    const tile: Tile = paint(emptyTile(), 0, [2, 3, 1]);
    let list = addDesign([], emptyTile(), 'plain', 1);
    expect(list).toHaveLength(0);
    for (let i = 0; i < 15; i++) list = addDesign(list, tile, 'turn', i);
    expect(list).toHaveLength(SAVED_MAX);
    expect(list[0]!.id).toBe(14);
    expect(cleanDesigns(undefined)).toEqual([]);
    expect(cleanDesigns({ a: 1 })).toEqual([]);
    const good = { id: 3, tile, mode: 'mirror' };
    expect(cleanDesigns([
      good,
      { ...good }, // duplicate id
      { id: 4, tile, mode: 'spin' }, // unknown repeat
      { id: 5, tile: tile.slice(1), mode: 'plain' }, // wrong size
      { id: 6, tile: paint(tile, 1, [9, 1, 0] as Cell), mode: 'plain' }, // unknown shape
      { id: 7, tile: paint(tile, 1, [0, 7, 0] as Cell), mode: 'plain' }, // unknown colour
      { id: 8, tile: paint(tile, 1, [0, 1, 4] as Cell), mode: 'plain' }, // bad turn
      { id: 9, tile: emptyTile(), mode: 'plain' }, // blank
      { tile, mode: 'plain' }, // no id: kept
      42, null, 'x',
    ])).toEqual([good, { id: 1, tile, mode: 'plain' }]);
    expect(cleanDesigns(Array.from({ length: 30 }, (_, i) => ({ id: i, tile, mode: 'plain' })))).toHaveLength(SAVED_MAX);
  });
});
