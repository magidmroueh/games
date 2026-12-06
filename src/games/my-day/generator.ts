import { createRng, type Level, type Rng } from '~/lib/rng';
import { content } from '~/content';
import { DAY_EVENTS, SEASONS, type DayEvent, type Season } from '~/content/everyday.types';

/**
 * Card ids: `e:wake` (a day event), `d:3` (Thursday, 0 = Monday), `m:11` (December, 0 = January).
 * Every puzzle is a set of slots, each accepting exactly one card, and a yard of cards.
 */
export type Mode = 'order' | 'gap' | 'season' | 'after';
export type Kind = 'day' | 'month';

export interface MyDayPuzzle {
  mode: Mode;
  /** The card each slot accepts. All different. */
  slots: string[];
  /** Cards to place: every slot's card plus any extra choices, shuffled. */
  cards: string[];
  /** For "gap": the row as card ids, with null where the gap is. */
  row: (string | null)[];
  /** For "season": the season of each slot. */
  seasons: Season[];
  /** For "after": `steps` days or months after `from`. */
  kind: Kind;
  from: number;
  steps: number;
}

export const SIZE: Record<Kind, number> = { day: 7, month: 12 };
export const cardId = (kind: Kind, i: number) => `${kind[0]}:${((i % SIZE[kind]) + SIZE[kind]) % SIZE[kind]}`;
export const eventId = (e: DayEvent) => `e:${e}`;
export const parse = (id: string) => {
  const [k, v] = id.split(':') as [string, string];
  return k === 'e' ? { kind: 'event' as const, event: v as DayEvent, index: DAY_EVENTS.indexOf(v as DayEvent) }
    : { kind: (k === 'd' ? 'day' : 'month') as Kind, index: Number(v) };
};

/** The season a month (0 = January) belongs to, from the content's season table. */
export const seasonOf = (month: number): Season => content.everyday.seasons.find((s) => s.months.includes(month))!.id;

/** A card may go in a slot only if it is that slot's card. */
export const accepts = (p: MyDayPuzzle, slot: number, card: string) => p.slots[slot] === card;

const notSorted = (rng: Rng, cards: string[]) => {
  let out = rng.shuffle(cards);
  while (out.every((c, i) => c === cards[i])) out = rng.shuffle(cards);
  return out;
};

const blank = { row: [], seasons: [], kind: 'day' as Kind, from: 0, steps: 0 };

export function generate(level: Level, seed: number): MyDayPuzzle {
  const rng = createRng(seed);
  if (level === 1) {
    // Four events of the day, always starting with waking up and ending with sleep.
    const middle = rng.shuffle(DAY_EVENTS.slice(1, -1)).slice(0, 2);
    const events = DAY_EVENTS.filter((e) => e === 'wake' || e === 'sleep' || middle.includes(e)).map(eventId);
    return { ...blank, mode: 'order', slots: events, cards: notSorted(rng, events) };
  }
  if (level === 2) {
    const kind: Kind = rng.chance(0.5) ? 'day' : 'month';
    const n = SIZE[kind];
    const first = rng.int(0, n - 1);
    const row: (string | null)[] = Array.from({ length: 5 }, (_, i) => cardId(kind, first + i));
    const gap = rng.int(1, 4);
    const answer = row[gap]!;
    row[gap] = null;
    // Choices: two names that are not in the row at all.
    const others = rng.shuffle(Array.from({ length: n - 5 }, (_, i) => cardId(kind, first + 5 + i)));
    return { ...blank, mode: 'gap', kind, row, slots: [answer], cards: rng.shuffle([answer, ...others.slice(0, 2)]) };
  }
  if (rng.chance(0.5)) {
    // One month from each season, to put in its season.
    const months = SEASONS.map((s) => rng.pick(content.everyday.seasons.find((x) => x.id === s)!.months));
    const slots = months.map((mo) => cardId('month', mo));
    return { ...blank, mode: 'season', seasons: [...SEASONS], slots, cards: notSorted(rng, slots) };
  }
  const kind: Kind = rng.chance(0.65) ? 'day' : 'month';
  const n = SIZE[kind];
  const from = rng.int(0, n - 1);
  const steps = kind === 'day' ? rng.int(2, 5) : rng.int(2, 6);
  const answer = cardId(kind, from + steps);
  // The near misses: one step short and one step too far.
  const cards = rng.shuffle([answer, cardId(kind, from + steps - 1), cardId(kind, from + steps + 1)]);
  return { ...blank, mode: 'after', kind, from, steps, slots: [answer], cards };
}
