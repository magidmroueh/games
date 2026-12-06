import { createRng, type Level, type Rng } from '~/lib/rng';
import { content } from '~/content';
import type { ColourId, SceneThingId } from '~/content/memory.types';

export interface SceneObj {
  id: number;
  kind: SceneThingId;
  colour: ColourId;
  /** Spot on the board, row by row. */
  slot: number;
}

export type ChangeType = 'gone' | 'colour' | 'move';
export type Change =
  | { type: 'gone'; obj: number; slot: number }
  | { type: 'colour'; obj: number; slot: number; from: ColourId; to: ColourId }
  | { type: 'move'; obj: number; from: number; to: number };

export interface ChangedPuzzle {
  cols: number;
  rows: number;
  before: SceneObj[];
  after: SceneObj[];
  changes: Change[];
}

export const LEVEL: Record<Level, { cols: number; rows: number; objects: number; changes: number; types: ChangeType[] }> = {
  1: { cols: 3, rows: 3, objects: 6, changes: 1, types: ['gone'] },
  2: { cols: 4, rows: 3, objects: 10, changes: 1, types: ['colour', 'move'] },
  3: { cols: 4, rows: 4, objects: 14, changes: 2, types: ['gone', 'colour', 'move'] },
};

/**
 * Colour changes only between colours that stay easy to tell apart, also for colour-blind children:
 * never red ↔ green (the most common confusion) or blue ↔ purple (close in lightness and hue).
 */
export function colourSwapOk(a: ColourId, b: ColourId): boolean {
  if (a === b) return false;
  const pair = [a, b].sort().join('-');
  return pair !== 'green-red' && pair !== 'blue-purple';
}

/** The spots a child may tap for a change: where it happened (for a move, the object itself, or where it was). */
export function targetsOf(c: Change): number[] {
  return c.type === 'move' ? [c.to, c.from] : [c.slot];
}

/** Which change (index) a tap on this spot finds, or -1. */
export function changeAt(p: ChangedPuzzle, slot: number): number {
  return p.changes.findIndex((c) => targetsOf(c).includes(slot));
}

/** What a spot shows: nothing, or one object in one colour. */
export function viewAt(scene: readonly SceneObj[], slot: number): string {
  const o = scene.find((x) => x.slot === slot);
  return o ? `${o.kind}:${o.colour}` : '';
}

export function applyChanges(before: readonly SceneObj[], changes: readonly Change[]): SceneObj[] {
  let out = before.map((o) => ({ ...o }));
  for (const c of changes) {
    if (c.type === 'gone') out = out.filter((o) => o.id !== c.obj);
    else if (c.type === 'colour') out = out.map((o) => (o.id === c.obj ? { ...o, colour: c.to } : o));
    else out = out.map((o) => (o.id === c.obj ? { ...o, slot: c.to } : o));
  }
  return out;
}

function makeChange(rng: Rng, type: ChangeType, obj: SceneObj, free: number[]): Change | null {
  if (type === 'gone') return { type, obj: obj.id, slot: obj.slot };
  if (type === 'colour') {
    const to = rng.pick(content.memory.colours.map((c) => c.id).filter((c) => colourSwapOk(obj.colour, c)));
    return { type, obj: obj.id, slot: obj.slot, from: obj.colour, to };
  }
  if (free.length === 0) return null;
  return { type, obj: obj.id, from: obj.slot, to: rng.pick(free) };
}

export function generate(level: Level, seed: number): ChangedPuzzle {
  const rng = createRng(seed);
  const L = LEVEL[level];
  const slots = L.cols * L.rows;
  const kinds = rng.shuffle(content.memory.sceneThings.map((t) => t.id)).slice(0, L.objects);
  const colours = content.memory.colours.map((c) => c.id);
  const places = rng.shuffle(Array.from({ length: slots }, (_, i) => i)).slice(0, L.objects);
  const before: SceneObj[] = kinds.map((kind, id) => ({ id, kind, colour: rng.pick(colours), slot: places[id]! }));

  // Different objects, and every spot involved in a change is used only once.
  const changes: Change[] = [];
  const used = new Set<number>();
  const picked = rng.shuffle(before).slice(0, L.changes);
  for (const obj of picked) {
    const free = Array.from({ length: slots }, (_, i) => i).filter((s) => !places.includes(s) && !used.has(s));
    const type = rng.pick(L.types);
    const c = makeChange(rng, type, obj, free) ?? makeChange(rng, 'colour', obj, free)!;
    changes.push(c);
    for (const s of targetsOf(c)) used.add(s);
  }
  return { cols: L.cols, rows: L.rows, before, after: applyChanges(before, changes), changes };
}
