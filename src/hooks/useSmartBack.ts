import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { canGoBackInApp, isRouteGone } from '@/lib/navStack';
import { consumeCheckInReturn } from '@/lib/checkin/planReturn';

/**
 * History-aware back navigation. If the user reached the current screen
 * via in-app navigation, go back one entry (preserving scroll). Otherwise
 * (deep link, fresh tab, external referrer) fall back to a sensible route.
 *
 * Exception: when the screen was opened from a check in's recommended steps,
 * back always returns to that step list so the rest of the plan is still there.
 */
export function useSmartBack(defaultFallback: string = '/dashboard') {
  const navigate = useNavigate();

  const goBack = useCallback((fallback?: string) => {
    const checkInRoute = consumeCheckInReturn(window.location.pathname);
    if (checkInRoute) {
      navigate(checkInRoute, { replace: true });
      return;
    }
    if (canGoBackInApp()) {
      navigate(-1);
    } else {
      navigate(fallback ?? defaultFallback, { replace: true });
    }
  }, [navigate, defaultFallback]);

  return { goBack, canGoBack: canGoBackInApp() };
}
