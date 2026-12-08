import { afterEach, describe, expect, it } from 'vitest';
import { canGoBackInApp } from '@/lib/navStack';

describe('canGoBackInApp', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
    sessionStorage.clear();
  });

  it('is false on the first screen of a tab, even with a leftover stored counter', () => {
    sessionStorage.setItem('tl_nav_depth', '4');
    window.history.replaceState({ idx: 0 }, '', '/chat');
    expect(canGoBackInApp()).toBe(false);
  });

  it('is true once there is an in-app screen behind the current one', () => {
    window.history.replaceState({ idx: 1 }, '', '/chat');
    expect(canGoBackInApp()).toBe(true);
  });

  it('is false when the history entry carries no position', () => {
    window.history.replaceState(null, '', '/chat');
    expect(canGoBackInApp()).toBe(false);
  });
});
