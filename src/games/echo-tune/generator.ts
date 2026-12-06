import { createRng, type Level } from '~/lib/rng';

/** A soft pentatonic set, low to high: C4 D4 E4 G4 A4 C5. Any order sounds gentle. */
export const FREQS = [261.63, 293.66, 329.63, 392, 440, 523.25] as const;
export const NOTES = FREQS.length;
/** Time between notes in the playback. */
export const NOTE_MS = 620;

export interface TunePuzzle {
  /** Note indexes (0 = lowest). */
  melody: number[];
  /** Note tiles to build with, in tray order. Each tile is used at most once. */
  tiles: number[];
  /** L3: the stave's dots hide after the first listen. */
  hideAfterFirst: boolean;
}

export const moves = (melody: readonly number[]) => melody.slice(1).map((n, i) => n - melody[i]!);

/** Can the melody be built from these tiles, each used once? Returns the tile for each note, or null. */
export function rebuild(tiles: readonly number[], melody: readonly number[]): number[] | null {
  const used = new Set<number>();
  const out: number[] = [];
  for (const note of melody) {
    const k = tiles.findIndex((t, i) => t === note && !used.has(i));
    if (k < 0) return null;
    used.add(k);
    out.push(k);
  }
  return out;
}

/** Slots that hold the wrong note (empty slots are not wrong). */
export function wrongSlots(melody: readonly number[], slots: readonly (number | null)[]): number[] {
  return slots.flatMap((note, i) => (note !== null && note !== melody[i] ? [i] : []));
}

export const isRebuilt = (melody: readonly number[], slots: readonly (number | null)[]) =>
  slots.length === melody.length && melody.every((n, i) => slots[i] === n);

export function isValid(p: TunePuzzle, level: Level): boolean {
  const { melody } = p;
  const n = melody.length;
  if (level === 1 ? n !== 3 : level === 2 ? n < 4 || n > 5 : n !== 6) return false;
  if (melody.some((x) => x < 0 || x >= NOTES)) return false;
  const d = moves(melody).map(Math.abs);
  if (d.some((x) => x === 0)) return false; // no repeated notes: every move is clear
  if (level === 1 && d.some((x) => x !== 1)) return false;
  if (level === 2 && d.some((x) => x > 2)) return false;
  if (level === 3 && (d.filter((x) => x >= 2).length < 2 || !d.some((x) => x >= 3))) return false;
  return rebuild(p.tiles, melody) !== null && p.tiles.length === n + (level === 1 ? 0 : 1);
}

export function generate(level: Level, seed: number): TunePuzzle {
  const rng = createRng(seed);
  for (;;) {
    const n = level === 1 ? 3 : level === 2 ? rng.int(4, 5) : 6;
    const steps = level === 1 ? [-1, 1] : level === 2 ? [-2, -1, 1, 2] : [-4, -3, -2, -1, 1, 2, 3, 4];
    const melody = [rng.int(0, NOTES - 1)];
    while (melody.length < n) {
      const next = melody[melody.length - 1]! + rng.pick(steps);
      if (next >= 0 && next < NOTES) melody.push(next);
    }
    const tiles = melody.slice();
    if (level > 1) {
      const unused = Array.from({ length: NOTES }, (_, i) => i).filter((x) => !melody.includes(x));
      tiles.push(rng.pick(unused.length ? unused : melody));
    }
    let tray = rng.shuffle(tiles);
    // The tray never spells out the melody in order.
    for (let tries = 0; tries < 8 && melody.every((x, i) => tray[i] === x); tries++) tray = rng.shuffle(tiles);
    const p: TunePuzzle = { melody, tiles: tray, hideAfterFirst: level === 3 };
    if (isValid(p, level) && !melody.every((x, i) => tray[i] === x)) return p;
  }
}
