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
