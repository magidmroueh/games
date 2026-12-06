import { describe, expect, it } from 'vitest';
import { VIEW, fitsAt, generate, homePoint, landAt, oceanSpot, pieceKey, places, rings, shapeOf, type Piece } from './generator';
import { EUROPE_MAP, WORLD_MAP } from './shapes';
import { LEVELS } from '~/lib/rng';
import { CONTINENT_IDS, EUROPE_COUNTRY_IDS, OCEAN_IDS } from '~/content/geography.types';

/** The snap radius the game uses, in map units (about 16 px on a phone). */
const SNAP = 45;

describe('world puzzle', () => {
  it('every piece has its place on the map and fits there', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const p = generate(level, seed);
        const all = places(p);
        expect(new Set(p.tray.map(pieceKey)).size).toBe(p.tray.length);
        for (const piece of p.tray) {
          expect(all.map(pieceKey)).toContain(pieceKey(piece));
          const [x, y] = homePoint(piece);
          expect(fitsAt(piece, x, y, 0)).toBe(true);
          expect(fitsAt(piece, x, y, SNAP)).toBe(true);
        }
      }
  });

  it('a land piece never fits on other land, and each home point is on its own land only', () => {
    const lands: Piece[] = [
      ...CONTINENT_IDS.map((id): Piece => ({ kind: 'continent', id })),
      ...EUROPE_COUNTRY_IDS.map((id): Piece => ({ kind: 'country', id })),
    ];
    for (const a of lands) {
      const [x, y] = homePoint(a);
      expect(landAt(a.kind === 'continent' ? 'world' : 'europe', x, y)).toBe(a.id);
      for (const b of lands) if (b.kind === a.kind && b.id !== a.id) expect(fitsAt(b, x, y, SNAP)).toBe(false);
    }
  });

  it('ocean label spots sit in open water', () => {
    for (const id of OCEAN_IDS) {
      const [x, y] = homePoint({ kind: 'ocean', id });
      expect(landAt('world', x, y)).toBeNull();
    }
  });

  it('follows the level rules', () => {
    for (let seed = 0; seed < 300; seed++) {
      const a = generate(1, seed);
      expect(a.map).toBe('world');
      expect(a.tray).toHaveLength(3);
      expect(a.tray.every((x) => x.kind === 'continent')).toBe(true);
      expect(a.oceans).toEqual([]);
      const b = generate(2, seed);
      expect(b.tray.filter((x) => x.kind === 'continent')).toHaveLength(2);
      expect(b.tray.filter((x) => x.kind === 'ocean')).toHaveLength(3);
      expect([...b.oceans].sort()).toEqual([...OCEAN_IDS].sort());
      const c = generate(3, seed);
      expect(c.map).toBe('europe');
      expect(c.tray).toHaveLength(4);
      expect(c.tray.every((x) => x.kind === 'country')).toBe(true);
    }
  });

  it('has an outline for every continent and country, inside its map', () => {
    const check = (piece: Piece, w: number, h: number) => {
      const s = shapeOf(piece)!;
      const rs = rings(s.d);
      expect(rs.length).toBeGreaterThan(0);
      for (const r of rs) {
        expect(r.length).toBeGreaterThanOrEqual(3);
        for (const [x, y] of r) {
          expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true);
          expect(x).toBeGreaterThanOrEqual(-1);
          expect(x).toBeLessThanOrEqual(w + 1);
          expect(y).toBeGreaterThanOrEqual(-1);
          expect(y).toBeLessThanOrEqual(h + 1);
        }
      }
      // Big enough to see and to aim at on a phone.
      expect(Math.max(s.box[2], s.box[3])).toBeGreaterThan(60);
    };
    for (const id of CONTINENT_IDS) check({ kind: 'continent', id }, WORLD_MAP.width, WORLD_MAP.height);
    for (const id of EUROPE_COUNTRY_IDS) check({ kind: 'country', id }, EUROPE_MAP.width, EUROPE_MAP.height);
  });

  it('ocean label spots sit in view and never overlap each other', () => {
    const spots = OCEAN_IDS.map(oceanSpot);
    const [vx, vy, vw, vh] = VIEW.world;
    for (const [x, y, w, h] of spots) {
      expect(x).toBeGreaterThanOrEqual(vx);
      expect(x + w).toBeLessThanOrEqual(vx + vw);
      expect(y).toBeGreaterThanOrEqual(vy);
      expect(y + h).toBeLessThanOrEqual(vy + vh);
    }
    for (let i = 0; i < spots.length; i++)
      for (let j = i + 1; j < spots.length; j++) {
        const [ax, ay, aw, ah] = spots[i]!;
        const [bx, by, bw, bh] = spots[j]!;
        expect(ax + aw < bx || bx + bw < ax || ay + ah < by || by + bh < ay).toBe(true);
      }
  });

  it('is deterministic', () => {
    expect(generate(2, 11)).toEqual(generate(2, 11));
  });
});
