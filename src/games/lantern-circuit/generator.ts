import { createRng, type Level } from '~/lib/rng';

export const COLS = 4;
export const ROWS = 3;

/** A wire shape is the set of sides it connects: N, E, S, W (sorted in that order). */
export type Conn = string;
export type Kind = 'wire' | 'battery' | 'lantern' | 'switch';
export interface Cell {
  x: number;
  y: number;
  kind: Kind;
  conn: Conn;
}
export type Arrangement = 'single' | 'series' | 'parallel';
export interface CircuitPuzzle {
  cells: Cell[];
  /** Indexes of wire cells that start empty. */
  gaps: number[];
  /** Wire shapes waiting in the tray (exactly the gaps' shapes, shuffled). */
  tray: Conn[];
  arrangement: Arrangement;
  hasSwitch: boolean;
}

const c = (x: number, y: number, conn: Conn, kind: Kind = 'wire'): Cell => ({ x, y, conn, kind });

/** One loop around the board; the battery stands on the left with + at the top. */
function ring(top: [Kind, Kind], right: Kind, bottom: [Kind, Kind]): Cell[] {
  return [
    c(0, 0, 'ES'), c(1, 0, 'EW', top[0]), c(2, 0, 'EW', top[1]), c(3, 0, 'SW'),
    c(0, 1, 'NS', 'battery'), c(3, 1, 'NS', right),
    c(0, 2, 'NE'), c(1, 2, 'EW', bottom[0]), c(2, 2, 'EW', bottom[1]), c(3, 2, 'NW'),
  ];
}

/** A ladder: two side-by-side branches, each with its own lantern. */
function ladder(): Cell[] {
  return [
    c(0, 0, 'ES'), c(1, 0, 'EW'), c(2, 0, 'ESW'), c(3, 0, 'SW'),
    c(0, 1, 'NS', 'battery'), c(2, 1, 'NS', 'lantern'), c(3, 1, 'NS', 'lantern'),
    c(0, 2, 'NE'), c(1, 2, 'EW'), c(2, 2, 'NEW'), c(3, 2, 'NW'),
  ];
}

const STEP: Record<string, [number, number, string]> = { N: [0, -1, 'S'], E: [1, 0, 'W'], S: [0, 1, 'N'], W: [-1, 0, 'E'] };

export interface Flow {
  /** Brightness per lantern cell index (0 = dark, 1 = full). */
  glow: Map<number, number>;
  /** Cells that carry current. */
  live: Set<number>;
}

/**
 * Current flows along any simple path from the cell above the battery (+) to the
 * cell below it (−). A lantern glows if some path passes through it; its brightness
 * is 1 ÷ the number of lanterns sharing the brightest such path.
 */
export function flow(p: CircuitPuzzle, filled: ReadonlySet<number>, switchOn: boolean): Flow {
  const at = new Map(p.cells.map((cell, i) => [`${cell.x},${cell.y}`, i]));
  const conducts = (i: number) => {
    const cell = p.cells[i]!;
    if (cell.kind === 'battery') return false;
    if (cell.kind === 'switch') return switchOn;
    return cell.kind !== 'wire' || !p.gaps.includes(i) || filled.has(i);
  };
  const bat = p.cells.findIndex((x) => x.kind === 'battery');
  const start = at.get(`${p.cells[bat]!.x},${p.cells[bat]!.y - 1}`)!;
  const end = at.get(`${p.cells[bat]!.x},${p.cells[bat]!.y + 1}`)!;
  const glow = new Map<number, number>();
  const live = new Set<number>();
  p.cells.forEach((x, i) => x.kind === 'lantern' && glow.set(i, 0));
  const path: number[] = [];
  const seen = new Set<number>();
  const walk = (i: number) => {
    if (!conducts(i) || seen.has(i)) return;
    seen.add(i);
    path.push(i);
    if (i === end) {
      const lamps = path.filter((k) => p.cells[k]!.kind === 'lantern');
      for (const k of path) live.add(k);
      live.add(bat);
      for (const k of lamps) glow.set(k, Math.max(glow.get(k)!, 1 / lamps.length));
    } else {
      const cell = p.cells[i]!;
      for (const d of cell.conn) {
        const [dx, dy, back] = STEP[d]!;
        const j = at.get(`${cell.x + dx},${cell.y + dy}`);
        if (j !== undefined && p.cells[j]!.conn.includes(back)) walk(j);
      }
    }
    path.pop();
    seen.delete(i);
  };
  walk(start);
  return { glow, live };
}

export const allGlow = (f: Flow) => [...f.glow.values()].every((v) => v > 0);

export function generate(level: Level, seed: number): CircuitPuzzle {
  const rng = createRng(seed);
  let cells: Cell[];
  let arrangement: Arrangement = 'single';
  let hasSwitch = false;
  if (level === 1) {
    cells = rng.chance(0.5) ? ring(['lantern', 'wire'], 'wire', ['wire', 'wire']) : ring(['wire', 'lantern'], 'wire', ['wire', 'wire']);
  } else if (level === 2) {
    hasSwitch = true;
    const sw: [Kind, Kind] = rng.chance(0.5) ? ['switch', 'wire'] : ['wire', 'switch'];
    cells = rng.chance(0.5) ? ring(['lantern', 'wire'], 'wire', sw) : ring(['wire', 'wire'], 'lantern', sw);
  } else {
    arrangement = rng.chance(0.5) ? 'series' : 'parallel';
    cells = arrangement === 'series' ? ring(['lantern', 'wire'], 'lantern', ['wire', 'wire']) : ladder();
  }
  const wires = cells.map((x, i) => (x.kind === 'wire' ? i : -1)).filter((i) => i >= 0);
  const count = level === 1 ? 1 : 3;
  for (;;) {
    const gaps = rng.shuffle(wires).slice(0, count).sort((a, b) => a - b);
    // Several pieces should not all be the same shape.
    if (count > 1 && new Set(gaps.map((g) => cells[g]!.conn)).size < 2) continue;
    return { cells, gaps, tray: rng.shuffle(gaps.map((g) => cells[g]!.conn)), arrangement, hasSwitch };
  }
}
