import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { SplashScreen, markInAppNavigation, resetInAppNavigationForTests } from '../SplashScreen';

afterEach(() => { cleanup(); resetInAppNavigationForTests(); vi.restoreAllMocks(); });
const kind = (el: HTMLElement) => el.querySelector('[data-tl-splash]')?.getAttribute('data-tl-splash');

it('stays the Theralink mark through every wait of signing in', () => {
  const signIn = render(<SplashScreen branded />);
  markInAppNavigation();
  expect(kind(render(<SplashScreen />).container)).toBe('true');
  signIn.unmount();
  expect(kind(render(<SplashScreen />).container)).toBe('true');
});

it('shows no mark when moving between screens later on', () => {
  const now = vi.spyOn(performance, 'now').mockReturnValue(1000);
  render(<SplashScreen branded />).unmount();
  markInAppNavigation();
  now.mockReturnValue(5000);
  expect(kind(render(<SplashScreen />).container)).toBe('quiet');
});
