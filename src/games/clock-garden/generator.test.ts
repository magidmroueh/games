import { describe, expect, it } from 'vitest';
import {
  addMinutes, at, DAY, dragHour, dragMinute, generate, hourAngle, hourOf, isSolved, minuteAngle, minuteOf, nudge, STEP, timeText,
} from './generator';
import { LEVELS } from '~/lib/rng';

const valid = (t: number) => Number.isInteger(t) && t >= 0 && t < DAY && t % STEP === 0;

describe('clock garden', () => {
  it('every target time is a real clock time in 5-minute steps', () => {
    for (const level of LEVELS)
      for (let seed = 0; seed < 600; seed++) {
        const p = generate(level, seed);
        expect(valid(p.target)).toBe(true);
        expect(valid(p.start)).toBe(true);
        expect(timeText(p.target)).toMatch(/^(1[0-2]|[1-9]):[0-5][05]$/);
        if (p.mode !== 'match') expect(p.start).not.toBe(p.target);
      }
  });

  it('keeps each level to its kind of time', () => {
    for (let seed = 0; seed < 600; seed++) {
      const a = generate(1, seed);
      expect(a.mode).toBe('set');
      expect(minuteOf(a.target)).toBe(0);
      expect(minuteOf(a.start)).toBe(0);
      const b = generate(2, seed);
      expect([0, 15, 30, 45]).toContain(minuteOf(b.target));
      if (b.mode === 'match') {
        expect(b.choices).toHaveLength(3);
        expect(new Set(b.choices).size).toBe(3);
        expect(b.choices.filter((c) => c === b.target)).toHaveLength(1);
        for (const c of b.choices) expect(valid(c)).toBe(true);
      } else expect(b.mode).toBe('set');
      const c = generate(3, seed);
      expect(c.mode).toBe('elapsed');
      expect(c.minutes).toBeGreaterThan(0);
      expect(c.minutes).toBeLessThanOrEqual(120);
    }
  });

  it('elapsed answers are the start plus the minutes, wrapping past 12', () => {
    let crossed = 0;
    for (let seed = 0; seed < 600; seed++) {
      const p = generate(3, seed);
      const raw = p.start + p.minutes;
      expect(p.target).toBe(raw % DAY);
      if (raw >= DAY || hourOf(p.start) < 12 !== hourOf(p.target) < 12) crossed++;
      // Walking the minute hand forward one step at a time reaches the answer.
      let t = p.start;
      for (let i = 0; i < p.minutes / STEP; i++) t = nudge(t, 'minute', 1);
      expect(isSolved(p, t)).toBe(true);
    }
    expect(crossed).toBeGreaterThan(100);
  });

  it('wraps known times correctly', () => {
    expect(timeText(addMinutes(at(11, 40), 35))).toBe('12:15');
    expect(timeText(addMinutes(at(12, 30), 45))).toBe('1:15');
    expect(timeText(addMinutes(at(12, 50), 20))).toBe('1:10');
    expect(timeText(addMinutes(at(3, 15), 50))).toBe('4:05');
    expect(timeText(addMinutes(at(10, 45), 120))).toBe('12:45');
    expect(timeText(addMinutes(at(11, 55), 10))).toBe('12:05');
    expect(timeText(at(12, 0))).toBe('12:00');
    expect(timeText(addMinutes(at(1, 0), -5))).toBe('12:55');
  });

  it('dragging the minute hand snaps to 5 minutes and carries the hour', () => {
    expect(timeText(dragMinute(at(3, 50), 7))).toBe('4:00'); // past 12 going forward
    expect(timeText(dragMinute(at(4, 5), 355))).toBe('4:00');
    expect(timeText(dragMinute(at(4, 0), 340))).toBe('3:55'); // back past 12
    expect(timeText(dragMinute(at(12, 55), 31))).toBe('1:05');
    expect(timeText(dragMinute(at(2, 0), 92))).toBe('2:15');
    for (let deg = -400; deg < 800; deg += 7) expect(valid(dragMinute(at(5, 20), deg))).toBe(true);
  });

  it('dragging the hour hand snaps to whole hours and keeps the minutes', () => {
    expect(timeText(dragHour(at(12, 0), 92))).toBe('3:00');
    expect(timeText(dragHour(at(12, 0), 350))).toBe('12:00');
    expect(timeText(dragHour(at(12, 0), 14))).toBe('12:00');
    expect(timeText(dragHour(at(12, 0), 16))).toBe('1:00');
    expect(timeText(dragHour(at(1, 30), hourAngle(at(7, 30))))).toBe('7:30');
    for (let t = 0; t < DAY; t += STEP) expect(dragHour(t, hourAngle(t))).toBe(t);
    for (let t = 0; t < DAY; t += STEP) expect(dragMinute(t, minuteAngle(t))).toBe(t);
  });

  it('arrow keys move whole hours or 5 minutes', () => {
    expect(timeText(nudge(at(12, 0), 'hour', 1))).toBe('1:00');
    expect(timeText(nudge(at(1, 0), 'hour', -1))).toBe('12:00');
    expect(timeText(nudge(at(9, 55), 'minute', 1))).toBe('10:00');
    expect(timeText(nudge(at(9, 0), 'minute', -1))).toBe('8:55');
  });

  it('is deterministic', () => {
    for (const level of LEVELS) expect(generate(level, 7)).toEqual(generate(level, 7));
  });
});
