import { createRng, type Level } from '~/lib/rng';
import { LANDMARK_IDS, TREASURE_IDS, type Direction, type LandmarkId, type TreasureId } from '~/content/geography.types';

export const SIZE = 5;
export const FOUR: readonly Direction[] = ['N', 'E', 'S', 'W'];
export const EIGHT: readonly Direction[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

/** Screen vectors: north is up (row − 1), east is right (column + 1). */
export const VEC: Record<Direction, readonly [number, number]> = {
  N: [0, -1], NE: [1, -1], E: [1, 0], SE: [1, 1], S: [0, 1], SW: [-1, 1], W: [-1, 0], NW: [-1, -1],
};

export interface Cell {
  x: number;
  y: number;
}
export interface Step {
  dir: Direction;
  count: number;
}
export interface Landmark extends Cell {
  id: LandmarkId;
}
export interface CompassPuzzle {
  start: Cell;
  steps: Step[];
  /** The hidden spot: where the steps end. */
  end: Cell;
  landmarks: Landmark[];
  treasure: TreasureId;
  /** L3: the start is given as a grid reference, and the child taps it first. */
  startByRef: boolean;
}

export const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const inside = (c: Cell) => c.x >= 0 && c.y >= 0 && c.x < SIZE && c.y < SIZE;

/** Grid reference: letters A–E across the top, numbers 1–5 down the side (B4 = column B, row 4). */
export const gridRef = (c: Cell) => `${String.fromCharCode(65 + c.x)}${c.y + 1}`;

/** Every square visited in order, start first, end last. */
export function walk(start: Cell, steps: readonly Step[]): Cell[] {
  const out = [start];
  let at = start;
  for (const s of steps)
    for (let k = 0; k < s.count; k++) {
      const [dx, dy] = VEC[s.dir];
      at = { x: at.x + dx, y: at.y + dy };
      out.push(at);
    }
  return out;
}

/** Which step the walker is on after `walked` squares, and how far into it. */
export function progress(steps: readonly Step[], walked: number): { step: number; done: number } {
  let left = walked;
  for (let i = 0; i < steps.length; i++) {
    if (left < steps[i]!.count) return { step: i, done: left };
    left -= steps[i]!.count;
  }
  return { step: steps.length, done: 0 };
}

const opposite = (a: Direction, b: Direction) => {
  const [ax, ay] = VEC[a];
  const [bx, by] = VEC[b];
  return ax === -bx && ay === -by;
};

/** Valid steps: inside the map, never crossing its own path, no step undone by the next. */
export function isValid(p: CompassPuzzle): boolean {
  const path = walk(p.start, p.steps);
  if (!path.every(inside)) return false;
  const keys = new Set(path.map(gridRef));
  if (keys.size !== path.length) return false;
  for (let i = 1; i < p.steps.length; i++) {
    const a = p.steps[i - 1]!.dir;
    const b = p.steps[i]!.dir;
    if (a === b || opposite(a, b)) return false;
  }
  return same(path[path.length - 1]!, p.end) && !p.landmarks.some((l) => same(l, p.end) || same(l, p.start));
}

const RULES: Record<Level, { steps: number; dirs: readonly Direction[]; max: number }> = {
  1: { steps: 2, dirs: FOUR, max: 3 },
  2: { steps: 4, dirs: FOUR, max: 3 },
  3: { steps: 3, dirs: EIGHT, max: 2 },
};

export function generate(level: Level, seed: number): CompassPuzzle {
  const rng = createRng(seed);
  const rule = RULES[level];
  for (;;) {
    const start = { x: rng.int(0, SIZE - 1), y: rng.int(0, SIZE - 1) };
    const steps: Step[] = [];
    for (let i = 0; i < rule.steps; i++) steps.push({ dir: rng.pick(rule.dirs), count: rng.int(1, rule.max) });
    // L3 always uses at least one in-between direction (north-east and so on).
    if (level === 3 && !steps.some((s) => s.dir.length === 2)) continue;
    const path = walk(start, steps);
    const end = path[path.length - 1]!;
    const free = [];
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (!same({ x, y }, end) && !same({ x, y }, start)) free.push({ x, y });
    const ids = rng.shuffle(LANDMARK_IDS).slice(0, 5);
    const landmarks = rng.shuffle(free).slice(0, ids.length).map((c, i) => ({ ...c, id: ids[i]! }));
    const p: CompassPuzzle = { start, steps, end, landmarks, treasure: rng.pick(TREASURE_IDS), startByRef: level === 3 };
    if (isValid(p)) return p;
  }
}
