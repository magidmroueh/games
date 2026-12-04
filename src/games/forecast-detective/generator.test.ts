import { describe, expect, it } from 'vitest';
import { cluesFromObservation, forecast, generate, POOLS } from './generator';

describe('forecast detective', () => {
  for (const level of [1, 2, 3] as const) {
    it(`level ${level}: the clues lead to exactly one of the three choices`, () => {
      for (let seed = 0; seed < 500; seed++) {
        const p = generate(level, seed);
        expect(forecast(p.clues)).toBe(p.answer);
        expect(p.choices).toHaveLength(3);
        expect(new Set(p.choices).size).toBe(3);
        expect(p.choices.filter((c) => c === p.answer)).toHaveLength(1);
        expect(POOLS[level]).toContain(p.answer);
      }
    });
  }

  it('covers every outcome at level 3', () => {
    const seen = new Set(Array.from({ length: 300 }, (_, s) => generate(3, s).answer));
    expect(seen).toEqual(new Set(POOLS[3]));
  });

  it('maps real observations onto clues', () => {
    expect(cluesFromObservation({ tempC: -3, windKph: 5, cloudCover: 100, precipitationChance: 90 })).toEqual({
      temp: 'cold', wind: 'calm', sky: 'dark',
    });
    expect(forecast(cluesFromObservation({ tempC: 20, windKph: 4, cloudCover: 10, precipitationChance: 0 }))).toBe('sunny');
    expect(forecast(cluesFromObservation({ tempC: 8, windKph: 3, cloudCover: 100, precipitationChance: 10, visibilityKm: 0.3 }))).toBe('fog');
  });

  it('accepts a custom scenario source', () => {
    const p = generate(2, 1, () => ({ temp: 'cold', wind: 'calm', sky: 'dark' }));
    expect(p.answer).toBe('snow');
  });
});
