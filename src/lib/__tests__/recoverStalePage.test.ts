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

  it('recovers the reported onboarding asset even after an earlier session recovery', () => {
    sessionStorage.setItem('theralink:chunk-recovery-at', '1793292344868');
    vi.stubGlobal('window', { location: { href: 'https://theralinkapp.me/therapist/onboarding?step=4#education', replace } });
    const message = 'Failed to fetch dynamically imported module: https://theralinkapp.me/assets/TherapistOnboarding-DvadtqUr.js';
    expect(recoverStalePage(message)).toBe(true);
    const destination = new URL(replace.mock.calls[0][0]);
    expect(destination.pathname).toBe('/therapist/onboarding');
    expect(destination.searchParams.get('step')).toBe('4');
    expect(destination.hash).toBe('#education');
    expect(recoverStalePage(message)).toBe(false);
    expect(replace).toHaveBeenCalledTimes(1);
  });

  it('allows one recovery for a later deployment without clearing saved answers or auth', () => {
    sessionStorage.setItem('saved-onboarding', 'education answer');
    localStorage.setItem('test-auth-session', 'untouched');
    expect(recoverStalePage('Failed to fetch dynamically imported module: https://theralinkapp.me/assets/TherapistOnboarding-old.js')).toBe(true);
    expect(recoverStalePage('Failed to fetch dynamically imported module: https://theralinkapp.me/assets/TherapistOnboarding-new.js')).toBe(true);
    expect(recoverStalePage('Failed to fetch dynamically imported module: https://theralinkapp.me/assets/TherapistOnboarding-new.js')).toBe(false);
    expect(sessionStorage.getItem('saved-onboarding')).toBe('education answer');
    expect(localStorage.getItem('test-auth-session')).toBe('untouched');
    localStorage.removeItem('test-auth-session');
  });

  it('allows normal error recovery if navigation fails', () => {
    replace.mockImplementation(() => { throw new Error('Navigation blocked'); });
    expect(recoverStalePage()).toBe(false);
  });
});