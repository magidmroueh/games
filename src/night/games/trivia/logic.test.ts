import { describe, expect, it } from 'vitest';
import { createRng } from '~/lib/rng';
import type { TrueFalseQuestion } from '../../content/trivia.types';
import { composeFib, landingPosition, placementCorrect, realPosition, scoreCompare, scoreFib, scorePins } from './logic';

describe('timeline', () => {
  const line = [1800, 1900, 1950];
  it('accepts a card between its neighbours, at either end too', () => {
    expect(placementCorrect(line, 0, 1700)).toBe(true);
    expect(placementCorrect(line, 1, 1850)).toBe(true);
    expect(placementCorrect(line, 3, 2000)).toBe(true);
    expect(placementCorrect(line, 0, 1850)).toBe(false);
    expect(placementCorrect(line, 3, 1920)).toBe(false);
  });
  it('same year counts on either side', () => {
    expect(placementCorrect(line, 1, 1900)).toBe(true);
    expect(placementCorrect(line, 2, 1900)).toBe(true);
    expect(placementCorrect([1900, 1900], 1, 1900)).toBe(true);
    expect(placementCorrect([476], 0, 476)).toBe(true);
  });
  it('a wrong card slides to its real place', () => {
    expect(realPosition(line, 1920)).toBe(2);
    expect(landingPosition(line, 0, 1920)).toBe(2);
    expect(landingPosition(line, 2, 1920)).toBe(2);
    expect(realPosition([], 1000)).toBe(0);
  });
});

describe('higher-or-lower scoring', () => {
  it('1 point and a growing streak when right; streak resets when wrong', () => {
    expect(scoreCompare(true, 2)).toEqual({ points: 1, streak: 3 });
    expect(scoreCompare(false, 2)).toEqual({ points: 0, streak: 0 });
  });
});

const tf = (id: string, answer: boolean, topic = 'science'): TrueFalseQuestion =>
  ({ id, answer, topic, statement: id, detail: '', difficulty: 'easy', source: '' }) as TrueFalseQuestion;

describe('find-the-fib', () => {
  it('always exactly one false of three, same topic when possible', () => {
    const trues = [tf('a', true), tf('b', true, 'music'), tf('c', true), tf('d', true, 'music')];
    for (let seed = 0; seed < 200; seed++) {
      const cards = composeFib(tf('f', false), trues, createRng(seed));
      expect(cards).toHaveLength(3);
      expect(cards.filter((c) => !c.answer)).toHaveLength(1);
      expect(new Set(cards.map((c) => c.id)).size).toBe(3);
      expect(cards.filter((c) => c.answer).every((c) => c.topic === 'science')).toBe(true);
    }
  });
  it('falls back to other topics and refuses a true fib', () => {
    const cards = composeFib(tf('f', false, 'art'), [tf('a', true), tf('b', true, 'music')], createRng(1));
    expect(cards.filter((c) => c.answer)).toHaveLength(2);
    expect(() => composeFib(tf('t', true), [tf('a', true), tf('b', true)], createRng(1))).toThrow();
  });
  it('1 point for each side that found it', () => {
    expect(scoreFib([2, 0, 2, null], 2)).toEqual([1, 0, 1, 0]);
  });
});

describe('pin-it scoring', () => {
  it('closest gets 2, ties share, no pin gets 0', () => {
    expect(scorePins([120, 80, 300])).toEqual([0, 2, 0]);
    expect(scorePins([80.2, 79.9, null])).toEqual([2, 2, 0]);
    expect(scorePins([null, null])).toEqual([0, 0]);
  });
});
