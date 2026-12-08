import { useScrollRestoration } from '@/hooks/useScrollRestoration';

/**
 * Mounted once inside RootLayout, so it runs for every route — not just the
 * ones that happen to render AppScrollContainer. Owns scroll restoration
 * globally (reset to top on a fresh PUSH navigation, restore the saved
 * offset on a POP/back) so every screen behaves the same way; previously
 * only the Dashboard route managed scroll at all, which left every other
 * page inheriting whatever scrollY the last page was at — the "lands at
 * the bottom" bug.
 */
export function NavigationTracker() {
  useScrollRestoration();

  return null;
}
