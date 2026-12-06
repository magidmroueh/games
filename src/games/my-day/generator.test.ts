import { describe, expect, it } from 'vitest';
import { accepts, cardId, generate, parse, seasonOf, SIZE, type MyDayPuzzle } from './generator';
import { content } from '~/content';
import { LEVELS } from '~/lib/rng';

/** Every way to put cards into slots so that each slot holds an accepted card. */
function solutions(p: MyDayPuzzle): string[][] {
  const out: string[][] = [];
  const go = (slot: number, used: string[]) => {
    if (slot === p.slots.length) return void out.push(used);
    for (const c of p.cards) if (!used.includes(c) && accepts(p, slot, c)) go(slot + 1, [...used, c]);
  };
  go(0, []);
  return out;
}

describe('my day', () => {
  it('every puzzle has exactly one correct placement, and every slot card is in the yard', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        expect(new Set(p.cards).size).toBe(p.cards.length);
        expect(new Set(p.slots).size).toBe(p.slots.length);
        for (const s of p.slots) expect(p.cards).toContain(s);
        expect(solutions(p)).toEqual([p.slots]);
      }
  });

  it('L1 is four picture events in the order of a day, never already in order', () => {
    const order = content.everyday.dayEvents.map((e) => e.id);
    for (let seed = 0; seed < 500; seed++) {
      const p = generate(1, seed);
      expect(p.mode).toBe('order');
      expect(p.slots).toHaveLength(4);
      const idx = p.slots.map((s) => order.indexOf(s.slice(2) as (typeof order)[number]));
      expect(idx.every((x) => x >= 0)).toBe(true);
      expect([...idx].sort((a, b) => a - b)).toEqual(idx);
      expect(p.slots[0]).toBe('e:wake');
      expect(p.slots[3]).toBe('e:sleep');
      expect(p.cards).not.toEqual(p.slots);
    }
  });

  it('L2 gaps sit in a row of days or months in calendar order, and the other choices are not in the row', () => {
    for (let seed = 0; seed < 500; seed++) {
      const p = generate(2, seed);
      expect(p.mode).toBe('gap');
      expect(p.row).toHaveLength(5);
      expect(p.row.filter((x) => x === null)).toHaveLength(1);
      const full = p.row.map((x) => x ?? p.slots[0]!);
      const first = parse(full[0]!).index;
      full.forEach((id, i) => expect(id).toBe(cardId(p.kind, first + i)));
      expect(p.cards).toHaveLength(3);
      for (const c of p.cards) {
        expect(parse(c).kind).toBe(p.kind);
        if (c !== p.slots[0]) expect(p.row).not.toContain(c);
      }
    }
  });

  it('L3 seasons get one month each, from the content season table, and "after" questions count on with wrapping', () => {
    let wrapped = 0;
    const modes = new Set<string>();
    for (let seed = 0; seed < 500; seed++) {
      const p = generate(3, seed);
      modes.add(p.mode);
      if (p.mode === 'season') {
        expect(p.seasons).toEqual(['spring', 'summer', 'autumn', 'winter']);
        p.slots.forEach((s, i) => expect(seasonOf(parse(s).index)).toBe(p.seasons[i]));
      } else {
        expect(p.mode).toBe('after');
        const answer = parse(p.slots[0]!).index;
        expect(answer).toBe((p.from + p.steps) % SIZE[p.kind]);
        if (p.from + p.steps >= SIZE[p.kind]) wrapped++;
        expect(p.cards).toHaveLength(3);
      }
    }
    expect(modes).toEqual(new Set(['season', 'after']));
    expect(wrapped).toBeGreaterThan(20);
    // The example from the spec: 3 days after Thursday is Sunday.
    expect(cardId('day', 3 + 3)).toBe('d:6');
    expect(content.everyday.weekdays[6]).toBe('Sunday');
  });

  it('every card has a name or picture in the content', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 200; seed++)
        for (const c of generate(level, seed).cards) {
          const x = parse(c);
          if (x.kind === 'event') expect(x.index).toBeGreaterThanOrEqual(0);
          else expect((x.kind === 'day' ? content.everyday.weekdays : content.everyday.months)[x.index]).toBeTruthy();
        }
  });

  it('is deterministic', () => {
    for (const level of LEVELS) expect(generate(level, 9)).toEqual(generate(level, 9));
  });
});
