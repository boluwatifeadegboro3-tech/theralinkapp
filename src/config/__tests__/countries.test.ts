import { describe, expect, it } from 'vitest';
import { allCountries, countryName } from '../countries';

describe('country names', () => {
  it('follow the language Theralink is shown in', () => {
    expect(countryName('DE', 'en')).toBe('Germany');
    expect(countryName('DE', 'fr')).toBe('Allemagne');
    expect(countryName('US', 'ar')).toMatch(/[\u0600-\u06ff]/);
  });

  it('can still be found by their English name', () => {
    const germany = allCountries('fr').find((c) => c.code === 'DE')!;
    expect(germany).toEqual({ code: 'DE', name: 'Allemagne', english: 'Germany' });
  });

  it('falls back to a name for a language the browser does not know', () => {
    expect(countryName('GB', 'not a language')).toBe('United Kingdom');
  });
});
