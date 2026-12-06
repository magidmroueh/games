import { CALM_IDEAS, INNER_WEATHERS, type CalmIdea, type InnerWeather } from '~/content/feelings.types';
import { createRng } from '~/lib/rng';

/** Weather inside has no puzzles. These pure helpers keep the little diary tidy. */
export const ENTRIES_MAX = 7;
export const IDEAS_SHOWN = 3;

const isWeather = (x: unknown): x is InnerWeather => typeof x === 'string' && (INNER_WEATHERS as readonly string[]).includes(x);

/**
 * Add today's weather, oldest first, keeping only the last 7.
 * `replaceLast` swaps the newest entry instead (the child changed their mind in the same visit).
 */
export function addEntry(list: readonly InnerWeather[], w: InnerWeather, replaceLast = false): InnerWeather[] {
  const base = replaceLast && list.length > 0 ? list.slice(0, -1) : list.slice();
  return [...base, w].slice(-ENTRIES_MAX);
}

/** Saved data comes from localStorage; keep only known weather names, and only the last 7. */
export function cleanEntries(raw: unknown): InnerWeather[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isWeather).slice(-ENTRIES_MAX);
}

/** Three different calm ideas to choose from. */
export function pickIdeas(seed: number): CalmIdea[] {
  return createRng(seed).shuffle(CALM_IDEAS).slice(0, IDEAS_SHOWN);
}
