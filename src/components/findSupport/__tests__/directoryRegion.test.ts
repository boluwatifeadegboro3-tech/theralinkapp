import { afterEach, describe, expect, it, vi } from 'vitest';
import { directoryRegionFor } from '../DirectoriesSection';

describe('directoryRegionFor', () => {
  afterEach(() => vi.restoreAllMocks());

  it('uses the country the person gave before the browser language', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    expect(directoryRegionFor('GB')).toBe('uk');
    expect(directoryRegionFor('France')).toBe('eu');
    expect(directoryRegionFor('NG')).toBe('global');
  });

  it('falls back to the browser language when no country is known', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    expect(directoryRegionFor(null)).toBe('us');
  });
});
