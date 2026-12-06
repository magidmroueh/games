import { describe, expect, it } from 'vitest';
import { addEntry, cleanEntries, ENTRIES_MAX, pickIdeas } from './generator';
import { CALM_IDEAS, INNER_WEATHERS, type InnerWeather } from '~/content/feelings.types';
import { feelings } from '~/content/en/feelings';

describe('weather inside', () => {
  it('keeps only the last 7 entries, oldest first', () => {
    let list: InnerWeather[] = [];
    for (let i = 0; i < 10; i++) list = addEntry(list, INNER_WEATHERS[i % INNER_WEATHERS.length]!);
    expect(ENTRIES_MAX).toBe(7);
    expect(list).toHaveLength(7);
    expect(list).toEqual(['rainy', 'stormy', 'windy', 'sunny', 'cloudy', 'foggy', 'rainy']);
  });

  it('can swap the newest entry when the child changes their mind', () => {
    expect(addEntry(['sunny', 'rainy'], 'foggy', true)).toEqual(['sunny', 'foggy']);
    expect(addEntry([], 'foggy', true)).toEqual(['foggy']);
    const full: InnerWeather[] = Array(7).fill('sunny');
    expect(addEntry(full, 'windy', true)).toEqual([...Array(6).fill('sunny'), 'windy']);
  });

  it('does not change the list it is given', () => {
    const list: InnerWeather[] = ['sunny'];
    addEntry(list, 'rainy');
    expect(list).toEqual(['sunny']);
  });

  it('cleans bad saved data', () => {
    expect(cleanEntries(null)).toEqual([]);
    expect(cleanEntries('sunny')).toEqual([]);
    expect(cleanEntries({ 0: 'sunny' })).toEqual([]);
    expect(cleanEntries(['sunny', 'snowy', 3, null, { w: 'rainy' }, 'rainy', 'SUNNY'])).toEqual(['sunny', 'rainy']);
    const long = Array.from({ length: 20 }, (_, i) => INNER_WEATHERS[i % 6]);
    expect(cleanEntries(long)).toEqual(long.slice(-7));
  });

  it('offers three different ideas from the six', () => {
    for (let seed = 0; seed < 300; seed++) {
      const ideas = pickIdeas(seed);
      expect(ideas).toHaveLength(3);
      expect(new Set(ideas).size).toBe(3);
      for (const i of ideas) expect(CALM_IDEAS).toContain(i);
    }
    const seen = new Set<string>();
    for (let seed = 0; seed < 300; seed++) for (const i of pickIdeas(seed)) seen.add(i);
    expect(seen.size).toBe(6);
  });

  it('names every weather and idea', () => {
    expect(Object.keys(feelings.weatherNames).sort()).toEqual([...INNER_WEATHERS].sort());
    expect(Object.keys(feelings.ideaNames).sort()).toEqual([...CALM_IDEAS].sort());
    for (const n of [...Object.values(feelings.weatherNames), ...Object.values(feelings.ideaNames)]) {
      expect(n.length).toBeGreaterThan(0);
      expect(n.length).toBeLessThanOrEqual(20);
    }
  });
});
