import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { canGoBackInApp } from '@/lib/navStack';

/**
 * History-aware back navigation. If the user reached the current screen
 * via in-app navigation, go back one entry (preserving scroll). Otherwise
 * (deep link, fresh tab, external referrer) fall back to a sensible route.
 */
export function useSmartBack(defaultFallback: string = '/dashboard') {
  const navigate = useNavigate();

  const goBack = useCallback((fallback?: string) => {
    if (canGoBackInApp()) {
      navigate(-1);
    } else {
      navigate(fallback ?? defaultFallback, { replace: true });
    }
  }, [navigate, defaultFallback]);

  return { goBack, canGoBack: canGoBackInApp() };
}
