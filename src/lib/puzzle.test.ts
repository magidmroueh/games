import { describe, expect, it } from 'vitest';
import { restore } from './puzzle';

describe('saved puzzle progress', () => {
  it('restores only the exact same puzzle', () => {
    const saved = { seed: 7, level: 2, history: [{ a: 1 }, { a: 2 }] };
    expect(restore(saved, 7, 2)).toEqual([{ a: 1 }, { a: 2 }]);
    expect(restore(saved, 8, 2)).toBeNull();
    expect(restore(saved, 7, 3)).toBeNull();
    expect(restore({ seed: 7, level: 2, history: [] }, 7, 2)).toBeNull();
    expect(restore(null, 7, 2)).toBeNull();
  });
});
