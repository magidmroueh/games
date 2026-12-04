import { createRng, type Level } from '~/lib/rng';

export type Species = 'sunflower' | 'cactus' | 'bluebell';
export type Water = 1 | 2 | 3; // a little, some, lots
export type Light = 'shade' | 'sun';

export interface PotSettings {
  water: Water;
  light: Light;
}

/** What each plant likes best. */
export const LIKES: Record<Species, PotSettings> = {
  sunflower: { water: 2, light: 'sun' },
  cactus: { water: 1, light: 'sun' },
  bluebell: { water: 3, light: 'shade' },
};

export const BLOOM = 4;
export const MAX_DAYS = 5;

/** Growth in one day. Only the plant's favourite conditions bloom within MAX_DAYS. */
export function dailyGrowth(species: Species, s: PotSettings): number {
  const like = LIKES[species];
  const w = s.water === like.water ? 1 : Math.abs(s.water - like.water) === 1 ? 0.5 : 0.25;
  const l = s.light === like.light ? 1 : 0.5;
  return w * l;
}

export const grow = (species: Species, stage: number, s: PotSettings) => Math.min(BLOOM, stage + dailyGrowth(species, s));

export interface SeedPuzzle {
  species: Species;
  mode: 'bloom' | 'fair';
  /** What the child can change. */
  editable: { water: boolean; light: boolean };
  /** Starting settings for the three pots. Locked values stay as they are. */
  start: [PotSettings, PotSettings, PotSettings];
  /** Fair test: the one thing to change between pots. */
  testVar?: 'water' | 'light';
  days: number;
}

export function generate(level: Level, seed: number): SeedPuzzle {
  const rng = createRng(seed);
  const species = rng.pick<Species>(['sunflower', 'cactus', 'bluebell']);
  const like = LIKES[species];
  const other: Light = like.light === 'sun' ? 'shade' : 'sun';

  if (level === 1) {
    // One variable. The other is already set just right and locked.
    if (rng.chance(0.6)) {
      const w = rng.pick<Water>(([1, 2, 3] as Water[]).filter((x) => x !== like.water));
      const s = { water: w, light: like.light };
      return { species, mode: 'bloom', editable: { water: true, light: false }, start: [s, s, s], days: MAX_DAYS };
    }
    const s = { water: like.water, light: other };
    return { species, mode: 'bloom', editable: { water: false, light: true }, start: [s, s, s], days: MAX_DAYS };
  }
  if (level === 2) {
    const s: PotSettings = { water: rng.pick<Water>([1, 2, 3]), light: rng.pick<Light>(['sun', 'shade']) };
    const fixed: PotSettings = s.water === like.water && s.light === like.light ? { ...s, light: other } : s;
    return { species, mode: 'bloom', editable: { water: true, light: true }, start: [fixed, fixed, fixed], days: MAX_DAYS };
  }
  // Level 3: a fair test. Change only one thing, then compare.
  const testVar = rng.pick<'water' | 'light'>(['water', 'light']);
  const s: PotSettings = { water: rng.pick<Water>([1, 2, 3]), light: rng.pick<Light>(['sun', 'shade']) };
  return { species, mode: 'fair', editable: { water: true, light: true }, start: [s, { ...s }, { ...s }], testVar, days: 3 };
}

/** Pots differ only in the test variable, and not all the same. */
export function isFairTest(pots: PotSettings[], testVar: 'water' | 'light'): boolean {
  const keep = testVar === 'water' ? 'light' : 'water';
  const sameOther = pots.every((p) => p[keep] === pots[0]![keep]);
  const varied = new Set(pots.map((p) => p[testVar])).size > 1;
  return sameOther && varied;
}

export function simulate(species: Species, pots: PotSettings[], days: number): number[] {
  return pots.map((s) => {
    let stage = 0;
    for (let d = 0; d < days; d++) stage = grow(species, stage, s);
    return stage;
  });
}

/** Which pots grew the most (ties all count as right). */
export function bestPots(species: Species, pots: PotSettings[], days: number): number[] {
  const g = simulate(species, pots, days);
  const max = Math.max(...g);
  return g.map((v, i) => (v === max ? i : -1)).filter((i) => i >= 0);
}
