/** five-in-thirty: all five in time scores 2, three or four score 1. */
export function fivePoints(count: number): number {
  return count >= 5 ? 2 : count >= 3 ? 1 : 0;
}

/** back-to-the-screen and act-it-out: at most this many skips per turn. */
export const MAX_SKIPS = 3;
export const canSkip = (skipsLeft: number) => skipsLeft > 0;

/** city-country-river letters: no Q, X or Y. */
export const LETTERS = 'ABCDEFGHIJKLMNOPRSTUVWZ'.split('');

/** city-country-river scoring guide: unique 10, shared 5, empty 0, per category. */
export function categoryPoints(answer: 'unique' | 'shared' | 'empty'): number {
  return answer === 'unique' ? 10 : answer === 'shared' ? 5 : 0;
}
