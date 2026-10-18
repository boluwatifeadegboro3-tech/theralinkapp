import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { recoverStalePage } from '../recoverStalePage';

describe('stale page recovery', () => {
  const replace = vi.fn();
  beforeEach(() => {
    sessionStorage.clear();
    replace.mockReset();
    vi.stubGlobal('window', { location: { href: 'https://theralinkapp.me/admin?tab=errors#report', replace } });
    vi.stubGlobal('navigator', { onLine: true });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('requests fresh HTML and preserves the Admin error-list destination', () => {
    expect(recoverStalePage()).toBe(true);
    const destination = new URL(replace.mock.calls[0][0]);
    expect(destination.pathname).toBe('/admin');
    expect(destination.searchParams.get('tab')).toBe('errors');
    expect(destination.hash).toBe('#report');
    expect(destination.searchParams.has('__tl_reload')).toBe(true);
  });

  it('never automatically reloads repeatedly in the same session', () => {
    expect(recoverStalePage()).toBe(true);
    expect(recoverStalePage()).toBe(false);
    expect(replace).toHaveBeenCalledTimes(1);
  });

  it('does not reload while offline', () => {
    vi.stubGlobal('navigator', { onLine: false });
    expect(recoverStalePage()).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });

  it('allows normal error recovery if navigation fails', () => {
    replace.mockImplementation(() => { throw new Error('Navigation blocked'); });
    expect(recoverStalePage()).toBe(false);
  });
});