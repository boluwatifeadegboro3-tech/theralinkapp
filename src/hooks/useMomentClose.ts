import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { consumeCheckInReturn } from '@/lib/checkin/planReturn';

/**
 * "Close" for a Moment screen's × button and its reflection footer's
 * "just close this" / "skip" links. Deliberately NOT history-based: unlike
 * useSmartBack (for genuine back buttons), a Moment can be reached deep into
 * a session with unrelated navigation behind it (e.g. the person tried a
 * suggested action that opened the journal, then came back) — navigate(-1)
 * would replay that real browser history and land back on the journal
 * instead of closing. Close always means "take me away from this", so it
 * goes to a fixed destination: the check-in step list when this Moment was
 * opened from one (so that context isn't lost), otherwise the dashboard.
 */
export function useMomentClose() {
  const navigate = useNavigate();

  const close = useCallback(() => {
    const checkInRoute = consumeCheckInReturn(window.location.pathname);
    navigate(checkInRoute ?? '/dashboard', { replace: true });
  }, [navigate]);

  return { close };
}
