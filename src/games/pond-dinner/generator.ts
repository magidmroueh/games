import { createRng, type Level } from '~/lib/rng';
import { content } from '~/content';
import type { FoodWeb, Living, LivingId } from '~/content/nature.types';

const { food } = content.nature;

export const livingOf = (id: LivingId): Living => food.living.find((l) => l.id === id)!;
export const eats = (eater: LivingId, eaten: LivingId) => livingOf(eater).eats.includes(eaten);

/** Places on the board. A chain uses c0, c1, …; a web uses a0 a1 (top arm), b0 b1 (bottom arm), s (shared), t (top). */
export type Slot = string;

export type Answer = 'more' | 'fewer' | 'same';

export interface Question {
  /** The animal that leaves. */
  gone: LivingId;
  /** The animal we ask about. */
  asked: LivingId;
  answer: Answer;
}

export interface DinnerPuzzle {
  kind: 'chain' | 'web';
  slots: Slot[];
  /** Every accepted way to fill the board (a web's two arms can swap rows). */
  solutions: Map<Slot, LivingId>[];
  tray: LivingId[];
  /** Level 3 only: asked once the web is built. */
  question: Question | null;
  chain?: LivingId[];
  web?: FoodWeb;
}

/** True if each living thing is eaten by the next, starting from a plant. */
export function isValidChain(chain: readonly LivingId[]): boolean {
  if (chain.length < 2 || livingOf(chain[0]!).kind !== 'plant') return false;
  return chain.every((id, i) => i === 0 || eats(id, chain[i - 1]!));
}

/** The members of a web. */
export const webMembers = (w: FoodWeb): LivingId[] => [...w.arms[0], ...w.arms[1], ...w.tail];

/** The web's eating links (eater, eaten). */
export const webLinks = (w: FoodWeb): [LivingId, LivingId][] => [
  [w.arms[0][1], w.arms[0][0]],
  [w.arms[1][1], w.arms[1][0]],
  [w.tail[0], w.arms[0][1]],
  [w.tail[0], w.arms[1][1]],
  [w.tail[1], w.tail[0]],
];

/**
 * What happens to `asked` if `gone` leaves, reading only this web's links, or null when the
 * web alone doesn't settle it. Fewer predators means more prey: if `gone` was the only animal
 * here eating `asked`, there are more of `asked`. If `gone` was the only food `asked` has here,
 * there are fewer of `asked`.
 */
export function effect(w: FoodWeb, gone: LivingId, asked: LivingId): Answer | null {
  const links = webLinks(w);
  const eatersOf = (id: LivingId) => links.filter(([, b]) => b === id).map(([a]) => a);
  const foodOf = (id: LivingId) => links.filter(([a]) => a === id).map(([, b]) => b);
  if (eatersOf(asked).length === 1 && eatersOf(asked)[0] === gone) return 'more';
  if (foodOf(asked).length === 1 && foodOf(asked)[0] === gone) return 'fewer';
  return null;
}

/** All the questions a web can ask with a clear answer, about animals only. */
export function questionsFor(w: FoodWeb): Question[] {
  const animals = webMembers(w).filter((id) => livingOf(id).kind === 'animal');
  const out: Question[] = [];
  for (const gone of animals)
    for (const asked of animals) {
      if (gone === asked) continue;
      const answer = effect(w, gone, asked);
      if (answer) out.push({ gone, asked, answer });
    }
  return out;
}

const WEB_SLOTS: Slot[] = ['a0', 'a1', 'b0', 'b1', 's', 't'];

export function generate(level: Level, seed: number): DinnerPuzzle {
  const rng = createRng(seed);
  if (level < 3) {
    const chain = rng.pick(level === 1 ? food.short : food.long);
    const slots = chain.map((_, i) => `c${i}`);
    return {
      kind: 'chain',
      slots,
      solutions: [new Map(slots.map((s, i) => [s, chain[i]!]))],
      tray: rng.shuffle(chain),
      question: null,
      chain,
    };
  }
  const web = rng.pick(food.webs);
  const fill = (top: 0 | 1) =>
    new Map<Slot, LivingId>([
      ['a0', web.arms[top][0]], ['a1', web.arms[top][1]],
      ['b0', web.arms[1 - top]![0]], ['b1', web.arms[1 - top]![1]],
      ['s', web.tail[0]], ['t', web.tail[1]],
    ]);
  // Ask the frogs-and-flies kind of question (fewer predators, more prey) more often than the other kind.
  const qs = questionsFor(web);
  const more = qs.filter((q) => q.answer === 'more');
  const question = rng.chance(0.7) || more.length === qs.length ? rng.pick(more) : rng.pick(qs.filter((q) => q.answer !== 'more'));
  return { kind: 'web', slots: WEB_SLOTS, solutions: [fill(0), fill(1)], tray: rng.shuffle(webMembers(web)), question, web };
}

/** A living thing fits a place if some accepted board agrees with it and with everything already placed. */
export function fits(p: DinnerPuzzle, placed: ReadonlyMap<Slot, LivingId>, slot: Slot, id: LivingId): boolean {
  if (placed.has(slot) || !p.slots.includes(slot)) return false;
  return p.solutions.some((sol) => sol.get(slot) === id && [...placed].every(([s, v]) => sol.get(s) === v));
}

export const isBuilt = (p: DinnerPuzzle, placed: ReadonlyMap<Slot, LivingId>) => placed.size === p.slots.length;
