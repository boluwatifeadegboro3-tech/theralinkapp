import { describe, expect, it } from 'vitest';
import { safeAuthDestination, signInDestination } from '../authDestination';

describe('email sign-in destinations', () => {
  it('preserves the exact email page with its query and anchor', () => {
    const location = { pathname: '/progress', search: '?tab=patterns&utm_source=email', hash: '#what-helps' };
    const authUrl = new URL(signInDestination(location), 'https://theralinkapp.me');
    expect(safeAuthDestination(authUrl.searchParams.get('redirect'))).toBe('/progress?tab=patterns&utm_source=email#what-helps');
  });
  it('preserves therapist email navigation', () => {
    expect(safeAuthDestination('/therapist?tab=sessions&client=client-a')).toBe('/therapist?tab=sessions&client=client-a');
  });
  it('rejects external destinations and login loops', () => {
    for (const path of ['https://example.com', '//example.com', '/\\example.com', '/auth?redirect=/auth', '/reset-password']) {
      expect(safeAuthDestination(path)).toBeNull();
    }
  });
});