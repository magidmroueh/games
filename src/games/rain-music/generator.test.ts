import { describe, expect, it } from 'vitest';
import { addTune, cleanTunes, emptyGrid, FREQS, isOn, nextStep, notesAt, STEPS, toggle, TUNES_MAX } from './generator';

describe('rain music', () => {
  it('toggles drops on and off without touching other steps', () => {
    let g = toggle(emptyGrid(), 2, 4);
    expect(isOn(g, 2, 4)).toBe(1);
    expect(notesAt(g, 2)).toEqual([4]);
    expect(notesAt(g, 3)).toEqual([]);
    g = toggle(g, 2, 4);
    expect(g).toEqual(emptyGrid());
  });

  it('sweeps 8 steps in a loop on a five-note scale', () => {
    let s = 0;
    for (let i = 0; i < STEPS; i++) s = nextStep(s);
    expect(s).toBe(0);
    expect(FREQS).toHaveLength(5);
    // pentatonic: no two notes a semitone apart
    const semis = FREQS.map((f) => Math.round(12 * Math.log2(f / 261.63)));
    for (const a of semis) for (const b of semis) if (a !== b) expect(Math.abs(a - b)).not.toBe(1);
  });

  it('keeps at most 6 tunes, newest first, ignores empty grids, and cleans bad data', () => {
    let list = addTune([], emptyGrid(), false, 1);
    expect(list).toHaveLength(0);
    for (let i = 0; i < 9; i++) list = addTune(list, toggle(emptyGrid(), 0, 0), i % 2 === 0, i);
    expect(list).toHaveLength(TUNES_MAX);
    expect(list[0]!.id).toBe(8);
    expect(cleanTunes([{ id: 1, grid: [255, 0, 0, 0, 0, 0, 0, 0], slow: 0 }, 'x', { grid: [1] }])).toEqual([
      { id: 1, slow: false, grid: [31, 0, 0, 0, 0, 0, 0, 0] },
    ]);
    expect(cleanTunes(null)).toEqual([]);
  });
});
