import { createRng, type Level } from '~/lib/rng';
import { content } from '~/content';
import type { CycleId, LifeCycle, StageId } from '~/content/nature.types';

const { cycles, stages } = content.nature;

export const cycleOf = (id: CycleId): LifeCycle => cycles.find((c) => c.id === id)!;
export const stageName = (id: StageId): string => stages.find((s) => s.id === id)!.name;
/** The cycle a stage belongs to (stage ids are unique across cycles). */
export const ownerOf = (id: StageId): LifeCycle => cycles.find((c) => c.detail.includes(id))!;

export interface CirclePuzzle {
  cycle: CycleId;
  /** The stages in order, clockwise. The last leads back to the first. */
  order: StageId[];
  /** Cards to place, shuffled: every stage, plus at level 3 one card from another animal. */
  tray: StageId[];
  decoy: StageId | null;
}

const lookOf = (id: StageId) => stages.find((s) => s.id === id)!.look;

/** Wrong cards for a cycle: stages of other animals' cycles that don't look like any of its own stages. */
export function decoysFor(cycle: LifeCycle, order: readonly StageId[]): StageId[] {
  const looks = new Set(order.map(lookOf).filter(Boolean));
  return cycles
    .filter((c) => c.id !== cycle.id && c.living === 'animal')
    .flatMap((c) => c.detail)
    .filter((id) => !order.includes(id) && !looks.has(lookOf(id)));
}

export function generate(level: Level, seed: number): CirclePuzzle {
  const rng = createRng(seed);
  if (level === 1) {
    const c = cycleOf('butterfly');
    return { cycle: c.id, order: c.stages, tray: rng.shuffle(c.stages), decoy: null };
  }
  if (level === 2) {
    const c = rng.pick(cycles.filter((x) => x.id !== 'butterfly'));
    return { cycle: c.id, order: c.stages, tray: rng.shuffle(c.stages), decoy: null };
  }
  const c = rng.pick(cycles);
  const decoy = rng.pick(decoysFor(c, c.detail));
  return { cycle: c.id, order: c.detail, tray: rng.shuffle([...c.detail, decoy]), decoy };
}

/**
 * Slots go clockwise from the top. A circle has no first place, so any turn of the
 * cycle counts: a card fits if some turn agrees with it and with every placed card.
 */
export function fits(p: CirclePuzzle, placed: ReadonlyMap<number, StageId>, slot: number, stage: StageId): boolean {
  const n = p.order.length;
  if (slot < 0 || slot >= n || placed.has(slot) || [...placed.values()].includes(stage)) return false;
  const all: [number, StageId][] = [...placed.entries(), [slot, stage]];
  for (let turn = 0; turn < n; turn++) if (all.every(([s, id]) => p.order[(s + turn) % n] === id)) return true;
  return false;
}

export const isSolved = (p: CirclePuzzle, placed: ReadonlyMap<number, StageId>) => placed.size === p.order.length;
