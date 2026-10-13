import { useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { CrisisSupportLink } from '@/components/shared/CrisisSupportLink';

// Routes confirmed (by direct inspection, not guesswork) to always render
// BOTH ClientSidebar (desktop) and MobileBottomNav (mobile) whenever this
// affordance would otherwise show — i.e. a client on these routes already
// has an equivalent "Get Help"/"Not okay right now?" link in view, so the
// floating button here would be redundant. Static entries match the exact
// pathname; prefix entries cover a route's own dynamic-segment siblings
// (e.g. '/therapists/:id') that render the same shell. Anything NOT in this
// list keeps the floating button by default — this stays an allowlist of
// confirmed-redundant pages, never an allowlist of pages that get it.
//
// If you add a new page here, re-verify yourself that it unconditionally
// renders ClientSidebar/MobileBottomNav for a logged-in client — this list
// can silently drift out of sync with actual page composition over time.
const REDUNDANT_EXACT_ROUTES = new Set([
  '/dashboard',
  '/tracks',
  '/circles',
  '/profile',
  '/settings',
  '/enterprise',
  '/guide',
  '/toolkit',
  '/tools',
  '/history',
  '/focus/goal',
  '/focus/new',
  '/support',
  '/ai-transparency',
  '/memory',
  '/library',
]);
const REDUNDANT_ROUTE_PREFIXES = ['/therapists', '/assessment', '/progress', '/journal/entry'];

function hasRedundantCoverage(pathname: string): boolean {
  if (REDUNDANT_EXACT_ROUTES.has(pathname)) return true;
  return REDUNDANT_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/**
 * A small "get support now" affordance guaranteed to render on every
 * authenticated client screen, regardless of whether that page remembers to
 * include MobileBottomNav/ClientSidebar/MomentChrome's own crisis links —
 * except on the routes above, which already carry that same link via their
 * own nav shell, where showing both would be redundant. Mounted once in
 * AppShell rather than per-page, so a future page can't accidentally ship
 * without it. Client-only — therapists/admins have their own console and
 * don't need this client-safety surface.
 */
// Sign-up, setup and public pages are outside the app itself — the floating
// button only belongs once the person is actually inside Theralink.
const PRE_APP_PREFIXES = ['/auth', '/role-select', '/onboarding', '/therapist/onboarding', '/therapist-signup', '/therapist-pending', '/reset-password', '/welcome', '/for-'];

export function GlobalCrisisAffordance() {
  const { user, userRole, profile, loading } = useAuth();
  const location = useLocation();
  const path = location.pathname;

  if (loading || !user) return null;
  if (!profile?.onboarding_completed) return null;
  if (userRole === 'therapist' || userRole === 'admin') return null;
  if (path === '/' || PRE_APP_PREFIXES.some((p) => path === p || path.startsWith(p))) return null;
  if (hasRedundantCoverage(path)) return null;

  return (
    <CrisisSupportLink
      className="fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:bottom-4 z-40 rounded-full border border-card-border bg-card/95 backdrop-blur-xl px-3 py-2 shadow-lg"
    />
  );
}
