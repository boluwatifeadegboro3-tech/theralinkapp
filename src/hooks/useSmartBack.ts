import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { canGoBackInApp, isRouteGone } from '@/lib/navStack';
import { consumeCheckInReturn } from '@/lib/checkin/planReturn';
import { currentReturnRoute } from '@/lib/returnRoute';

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
    // Opened from a picker (Calm now, a Toolkit group): back returns to that picker.
    const returnRoute = currentReturnRoute();
    if (returnRoute) {
      navigate(returnRoute, { replace: true });
      return;
    }
    if (canGoBackInApp()) {
      navigate(-1);
      // Skip over screens for things that no longer exist (deleted entry,
      // removed focus area, finished flow) and land on the nearest one
      // that is still there.
      let hops = 0;
      const skip = () => {
        if (hops >= 5) return;
        if (!isRouteGone(window.location.pathname)) return;
        hops += 1;
        if (canGoBackInApp()) {
          navigate(-1);
          window.setTimeout(skip, 60);
        } else {
          navigate(fallback ?? defaultFallback, { replace: true });
        }
      };
      window.setTimeout(skip, 60);
    } else {
      navigate(fallback ?? defaultFallback, { replace: true });
    }
  }, [navigate, defaultFallback]);

  return { goBack, canGoBack: canGoBackInApp() };
}
