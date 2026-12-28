import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { consumeCheckInReturn } from '@/lib/checkin/planReturn';
import { useAuth } from '@/lib/auth';
import { clearMomentState, momentReturnRoute } from '@/lib/momentContinuity';
import { safeReturnRoute } from '@/lib/returnRoute';
import { lastNonMomentRoute } from '@/lib/lastNonMomentRoute';
import { markScrollRestoreFor } from '@/hooks/useScrollRestoration';

/**
 * "Close" for a Moment screen's × button and its reflection footer's
 * "just close this" / "skip" links. Deliberately NOT history-based: unlike
 * useSmartBack (for genuine back buttons), a Moment can be reached deep into
 * a session with unrelated navigation behind it (e.g. the person tried a
 * suggested action that opened the journal, then came back) — navigate(-1)
 * would replay that real browser history and land back on the journal
 * instead of closing. Close always means "take me away from this", so it
 * goes to a fixed destination: the check-in step list when this Moment was
 * opened from one (so that context isn't lost), otherwise the dashboard. A
 * visitor without an account goes back to choosing how they feel, never to sign-in.
 */
export function useMomentClose() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const close = useCallback(() => {
    clearMomentState(user?.id, window.location.pathname);
    const rawReturn = new URLSearchParams(window.location.search).get('returnTo');
    const returnTo = momentReturnRoute(rawReturn) ?? safeReturnRoute(rawReturn);
    const checkInRoute = consumeCheckInReturn(window.location.pathname);
    const destination = returnTo ?? checkInRoute ?? lastNonMomentRoute() ?? (user?.id ? '/dashboard' : '/try');
    // A replace navigation reads as a "fresh visit" to useScrollRestoration
    // (which only restores on a POP), so closing a Moment otherwise always
    // scrolled the destination back to the top instead of where the person
    // actually was before opening it.
    markScrollRestoreFor(destination.split('?')[0]);
    navigate(destination, { replace: true });
  }, [navigate, user?.id]);

  return { close };
}
