import { describe, expect, it } from 'vitest';
import { check, fewestBeams, fillings, generate, holds, makeTruss, triangles, type Truss } from './generator';
import { LEVELS } from '~/lib/rng';

/** Beam index between two joints given as [row, x]. */
const beam = (t: Truss, a: [number, number], b: [number, number]) => {
  const j = (r: number, x: number) => t.joints.findIndex((q) => q.row === r && q.x === x);
  const ja = j(...a), jb = j(...b);
  const i = t.beams.findIndex((q) => (q.a === ja && q.b === jb) || (q.a === jb && q.b === ja));
  if (i < 0) throw new Error(`no beam ${a} ${b}`);
  return i;
};
const deck = (t: Truss) => t.beams.map((b, i) => (b.deck ? i : -1)).filter((i) => i >= 0);
/** The upward triangle under deck piece k: two diagonals down to the joint between. */
const under = (t: Truss, k: number) => [beam(t, [0, k], [1, k + 0.5]), beam(t, [1, k + 0.5], [0, k + 1])];

describe('bridge rule', () => {
  it('builds equal-sided rows of joints with neighbouring beams only', () => {
    const t = makeTruss(4, 2);
    expect(t.joints.filter((j) => j.row === 0)).toHaveLength(5);
    expect(t.joints.filter((j) => j.row === 1)).toHaveLength(4);
    expect(t.joints.filter((j) => j.row === 2)).toHaveLength(3);
    for (const b of t.beams) {
      const A = t.joints[b.a]!, B = t.joints[b.b]!;
      const len = Math.hypot(A.x - B.x, (A.row - B.row) * Math.sqrt(3) / 2);
      expect(len).toBeCloseTo(1);
    }
    expect(deck(t)).toHaveLength(4);
  });

  it('a road alone does not hold: the deck joints have no triangles', () => {
    const t = makeTruss(3, 1);
    const c = check(t, new Set(deck(t)), 1);
    expect(c.deckComplete).toBe(true);
    expect(c.holds).toBe(false);
    expect(c.weak).toHaveLength(4);
  });

  it('a complete deck with a triangle at every deck joint holds', () => {
    const t = makeTruss(3, 1);
    const built = new Set([...deck(t), ...under(t, 0), ...under(t, 2)]);
    expect(triangles(t, built)).toHaveLength(2);
    expect(holds(t, built, 1)).toBe(true);
  });

  it('a gap in the road never holds, however many triangles', () => {
    const t = makeTruss(3, 1);
    const all = new Set(t.beams.map((_, i) => i));
    all.delete(deck(t)[1]!);
    const c = check(t, all, 1);
    expect(c.deckComplete).toBe(false);
    expect(c.holds).toBe(false);
  });

  it('one deck joint without a triangle is enough to fail, and it is the one reported', () => {
    const t = makeTruss(3, 1);
    const built = new Set([...deck(t), ...under(t, 0), ...under(t, 1)]);
    const c = check(t, built, 1);
    expect(c.holds).toBe(false);
    expect(c.weak.map((j) => t.joints[j])).toEqual([{ row: 0, x: 3 }]);
  });

  it('a downward triangle (hanging from two lower joints) also supports a deck joint', () => {
    const t = makeTruss(3, 1);
    const built = new Set([...deck(t), ...under(t, 0), ...under(t, 2), beam(t, [1, 0.5], [1, 1.5])]);
    expect(holds(t, built, 1)).toBe(true);
    built.delete(under(t, 2)[0]!);
    built.delete(under(t, 2)[1]!);
    built.add(beam(t, [0, 2], [1, 1.5]));
    built.add(beam(t, [1, 1.5], [1, 2.5]));
    built.add(beam(t, [0, 2], [1, 2.5]));
    // Joint x=3 now has no triangle.
    expect(check(t, built, 1).weak.map((j) => t.joints[j])).toEqual([{ row: 0, x: 3 }]);
  });

  it('a heavy cart needs a second row of triangles below the first', () => {
    const t = makeTruss(4, 2);
    const first = new Set([...deck(t), ...under(t, 0), ...under(t, 1), ...under(t, 2), ...under(t, 3)]);
    expect(holds(t, first, 1)).toBe(true);
    expect(holds(t, first, 2)).toBe(false);
    expect(check(t, first, 2).weak.every((j) => t.joints[j]!.row === 1)).toBe(true);
    // Second row: upward triangles under row 1 at x = 0.5–1.5 and 2.5–3.5, and the one between.
    const second = [
      beam(t, [1, 0.5], [1, 1.5]), beam(t, [1, 0.5], [2, 1]), beam(t, [2, 1], [1, 1.5]),
      beam(t, [1, 2.5], [1, 3.5]), beam(t, [1, 2.5], [2, 3]), beam(t, [2, 3], [1, 3.5]),
    ];
    const both = new Set([...first, ...second]);
    expect(holds(t, both, 2)).toBe(true);
    // A triangle within row 1 and the deck does not count for the second row.
    both.delete(second[3]!);
    expect(holds(t, both, 2)).toBe(false);
  });
});

describe('bridge puzzles', () => {
  const SEEDS = 150;
  const counts = { 1: 1, 2: 3, 3: 4 } as const;

  it('every puzzle starts broken and can be fixed with exactly the missing beams', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < SEEDS; seed++) {
        const p = generate(level, seed);
        expect(holds(p.truss, new Set(p.fixed), p.load)).toBe(false);
        expect(p.need).toBe(counts[level]);
        expect(fewestBeams(p)).toBe(p.need);
        expect(p.tray).toBeGreaterThanOrEqual(p.need);
        expect(p.slots.every((s) => !p.fixed.includes(s))).toBe(true);
        expect(fillings(p, p.need).some((f) => f.holds)).toBe(true);
      }
  });

  it('L1: one empty place and one beam', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const p = generate(1, seed);
      expect(p.slots).toHaveLength(1);
      expect(p.tray).toBe(1);
      expect(p.load).toBe(1);
    }
  });

  it('L2: three missing beams, more empty places, and spare beams left over', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const p = generate(2, seed);
      expect(p.tray).toBe(5);
      expect(p.slots.length).toBeGreaterThan(p.tray);
    }
  });

  it('L3: a heavy cart, exactly enough beams, and where they go matters', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const p = generate(3, seed);
      expect(p.load).toBe(2);
      expect(p.tray).toBe(p.need);
      const f = fillings(p, p.need);
      expect(f.some((x) => x.holds)).toBe(true);
      expect(f.some((x) => !x.holds)).toBe(true);
      // The light-cart rule alone would not be enough for the solution: the second row is needed.
      const solution = f.find((x) => x.holds)!.pick;
      expect(p.truss.joints.some((j) => j.row === 2)).toBe(true);
      expect(holds(p.truss, new Set([...p.fixed, ...solution]), 2)).toBe(true);
    }
  });

  it('is deterministic', () => {
    expect(generate(2, 42)).toEqual(generate(2, 42));
  });
});
