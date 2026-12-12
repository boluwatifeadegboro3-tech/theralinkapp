import { describe, it, expect } from 'vitest';
import { MOMENT_VARIANTS, nextVersion, variantFor, versionsFor } from '../momentVariants';
import { PRESSURE_MOMENTS } from '@/pages/moments/pressureMoments';

describe('moment variants', () => {
  it('moves to new words on every visit', () => {
    expect(nextVersion(null, 3, undefined, null)).toBe(0);
    expect(nextVersion(0, 3, undefined, 'better')).toBe(1);
    expect(nextVersion(2, 3, undefined, 'worse')).toBe(0);
  });

  it('keeps a calming breath that helped, and swaps one that did not', () => {
    expect(nextVersion(1, 4, 'breath', 'better')).toBe(1);
    expect(nextVersion(1, 4, 'breath', 'worse')).toBe(2);
    expect(nextVersion(1, 4, 'breath', 'same')).toBe(2);
  });

  it('gives shared breathing versions to breath steps without their own', () => {
    expect(versionsFor('fear-of-failure', 0, 'breath')).toBe(4);
    expect(variantFor('fear-of-failure', 0, 1, 'breath')?.body).toMatch(/dizzy/);
  });

  it('never has more variant slots than a Moment has steps', () => {
    for (const [id, def] of Object.entries(PRESSURE_MOMENTS)) {
      expect(MOMENT_VARIANTS[id]?.length ?? 0, id).toBeLessThanOrEqual(def.steps.length);
    }
  });

  it('keeps every breathing version safe', () => {
    for (const list of Object.values(MOMENT_VARIANTS)) for (const step of list) for (const variant of step ?? []) {
      if (/breathe in|in for four/i.test(variant.body ?? '')) expect(variant.body).toMatch(/dizzy|slow/i);
    }
  });
});
