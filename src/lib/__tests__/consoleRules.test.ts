import { describe, expect, it } from 'vitest';
import { findCrisisCountry } from '@/config/crisisResources';
import { shouldResetConsoleEntry } from '@/lib/consoleEntry';

describe('helplines by country', () => {
  it('finds the United Kingdom by code, by full name and by common short names', () => {
    for (const value of ['GB', 'gb', 'United Kingdom', ' united kingdom ', 'UK', 'Great Britain']) {
      expect(findCrisisCountry(value)?.code).toBe('GB');
    }
  });
  it('returns nothing for a country with no authored helplines', () => {
    expect(findCrisisCountry('Atlantis')).toBeNull();
    expect(findCrisisCountry('')).toBeNull();
  });
});

describe('therapist console entry', () => {
  const params = (query: string) => new URLSearchParams(query);
  it('opens Home for a copied address that only names a section', () => {
    expect(shouldResetConsoleEntry('POP', params('view=workspace'), 0)).toBe(true);
  });
  it('keeps the client and section when returning from a preview or reloading', () => {
    expect(shouldResetConsoleEntry('POP', params('view=workspace&client=abc&wtab=clinical'), 0)).toBe(false);
    expect(shouldResetConsoleEntry('POP', params('view=workspace'), 2)).toBe(false);
  });
  it('keeps the screen a therapist returns to from Stripe, then resets a later plain reload', () => {
    expect(shouldResetConsoleEntry('POP', new URLSearchParams('view=admin&billingTab=getting-paid&payments=return'), 0)).toBe(false);
    expect(shouldResetConsoleEntry('POP', new URLSearchParams('view=admin&billingTab=getting-paid'), 0)).toBe(true);
  });
});
