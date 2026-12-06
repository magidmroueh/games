import { describe, expect, it } from 'vitest';
import { nature } from './nature';

describe('nature content: life cycles', () => {
  const { stages, cycles } = nature;
  const ids = stages.map((s) => s.id);

  it('names every stage once', () => {
    expect(new Set(ids).size).toBe(ids.length);
    const names = stages.map((s) => s.name);
    expect(new Set(names).size).toBe(names.length);
    for (const s of stages) expect(s.name).toMatch(/^[a-z][a-z ]*[a-z]$/);
  });

  it('has the four cycles, each with its stages in order', () => {
    expect(cycles.map((c) => c.id).sort()).toEqual(['butterfly', 'chicken', 'frog', 'sunflower']);
    for (const c of cycles) {
      expect(c.stages).toHaveLength(4);
      expect(c.detail.length).toBeGreaterThanOrEqual(5);
      expect(c.detail.length).toBeLessThanOrEqual(6);
      expect(new Set(c.detail).size).toBe(c.detail.length);
      for (const s of c.detail) expect(ids).toContain(s);
      // The detailed cycle keeps every basic stage, in the same order, and starts and ends the same way.
      const kept = c.detail.filter((s) => c.stages.includes(s));
      expect(kept).toEqual(c.stages);
      expect(c.detail[0]).toBe(c.stages[0]);
    }
  });

  it('uses every stage in exactly one cycle', () => {
    const all = cycles.flatMap((c) => c.detail);
    expect(all.sort()).toEqual([...ids].sort());
  });

  it('starts every cycle with an egg, spawn or seed, and ends with the grown-up form', () => {
    const look = (id: string) => stages.find((s) => s.id === id)!.look;
    for (const c of cycles) {
      expect(look(c.stages[0]!)).toBe('start');
      for (const s of c.detail.slice(1)) expect(look(s)).toBeUndefined();
    }
    expect(cycles.find((c) => c.id === 'butterfly')!.stages).toEqual(['butterfly-egg', 'caterpillar', 'chrysalis', 'butterfly']);
    expect(cycles.find((c) => c.id === 'frog')!.stages).toEqual(['frogspawn', 'tadpole', 'froglet', 'frog']);
    expect(cycles.find((c) => c.id === 'sunflower')!.living).toBe('plant');
  });
});

describe('nature content: tracks and trees', () => {
  const { tracks, trees } = nature;

  it('has five animals with different prints that match the sources', () => {
    const ids = tracks.animals.map((a) => a.id);
    expect(ids.sort()).toEqual(['cat', 'deer', 'dog', 'duck', 'fox']);
    const prints = tracks.animals.map((a) => JSON.stringify(a.print));
    expect(new Set(prints).size).toBe(prints.length);
    const by = Object.fromEntries(tracks.animals.map((a) => [a.id, a.print]));
    expect(by.duck).toMatchObject({ toes: 3, webbed: true });
    expect(by.deer).toMatchObject({ toes: 2, hoof: true, outline: 'heart' });
    expect(by.cat).toMatchObject({ toes: 4, claws: false, outline: 'round' });
    expect(by.dog).toMatchObject({ toes: 4, claws: true });
    expect(by.fox).toMatchObject({ toes: 4, claws: true, outline: 'oval' });
    expect(by.dog!.lengthCm).toBeGreaterThan(by.fox!.lengthCm);
    expect(by.fox!.lengthCm).toBeGreaterThan(by.cat!.lengthCm);
    for (const a of tracks.animals) {
      expect(a.name).toMatch(/^[a-z]+$/);
      expect(a.clue).toMatch(/^[A-Z].{8,60}\.$/);
    }
  });

  it('uses three animals per level, each set with three different prints', () => {
    for (const set of [tracks.easy, tracks.alike]) {
      expect(set).toHaveLength(3);
      expect(new Set(set).size).toBe(3);
      for (const id of set) expect(tracks.animals.map((a) => a.id)).toContain(id);
    }
    expect([...tracks.easy].sort()).toEqual(['cat', 'deer', 'duck']);
    expect([...tracks.alike].sort()).toEqual(['cat', 'dog', 'fox']);
  });

  it('has the five trees, each with its own leaf shape, seed and description', () => {
    expect(trees.map((t) => t.id).sort()).toEqual(['beech', 'birch', 'horse-chestnut', 'maple', 'oak']);
    for (const key of ['name', 'clue'] as const) expect(new Set(trees.map((t) => t[key])).size).toBe(5);
    expect(new Set(trees.map((t) => t.leaf.shape)).size).toBe(5);
    expect(new Set(trees.map((t) => t.seed.name)).size).toBe(5);
    for (const t of trees) {
      // Screen-reader descriptions must not give the tree away.
      expect(t.leaf.look.toLowerCase()).not.toContain(t.name.split(' ')[0]);
      expect(t.seed.look.toLowerCase()).not.toContain(t.name.split(' ')[0]);
      expect(t.clue).toMatch(/\.$/);
    }
    const by = Object.fromEntries(trees.map((t) => [t.id, t]));
    expect(by.oak!.seed.name).toBe('acorn');
    expect(by['horse-chestnut']!.seed.name).toBe('conker');
    expect(by.maple!.leaf.shape).toBe('palmate');
  });
});

describe('nature content: food chains', () => {
  const { living, short, long, webs } = nature.food;
  const ids = living.map((l) => l.id);

  it('names every living thing once, with what it eats', () => {
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(living.map((l) => l.name)).size).toBe(ids.length);
    expect(new Set(living.map((l) => l.plural)).size).toBe(ids.length);
    for (const l of living) {
      expect(l.name).toMatch(/^[a-z][a-z ]*$/);
      expect(l.plural).toMatch(/^[a-z][a-z ]*$/);
      if (l.kind === 'plant') expect(l.eats).toEqual([]);
      else expect(l.eats.length).toBeGreaterThan(0);
      for (const e of l.eats) {
        expect(ids).toContain(e);
        expect(e).not.toBe(l.id);
      }
    }
  });

  it('never has two living things that eat each other', () => {
    for (const a of living) for (const b of a.eats) expect(living.find((l) => l.id === b)!.eats).not.toContain(a.id);
  });

  it('has enough chains and webs, every member known', () => {
    expect(short.length).toBeGreaterThanOrEqual(5);
    expect(long.length).toBeGreaterThanOrEqual(4);
    expect(webs.length).toBeGreaterThanOrEqual(3);
    for (const c of [...short, ...long, ...webs.flatMap((w) => [...w.arms.flat(), ...w.tail])]) for (const id of [c].flat()) expect(ids).toContain(id);
    expect(new Set(short.map((c) => c.join())).size).toBe(short.length);
    expect(new Set(long.map((c) => c.join())).size).toBe(long.length);
  });
});
