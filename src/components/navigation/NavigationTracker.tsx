import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { bumpDepth, popDepth } from '@/lib/navStack';

/**
 * Mounted once inside RootLayout. Tracks the in-app nav stack depth
 * so SmartBackButton knows whether navigate(-1) is safe. Scroll restoration
 * is owned by AppScrollContainer; keeping it out of this global tracker avoids
 * two effects racing to reset the dashboard position.
 */
export function NavigationTracker() {
  const location = useLocation();
  const navType = useNavigationType(); // 'POP' | 'PUSH' | 'REPLACE'

  // Track stack depth on each navigation.
  useEffect(() => {
    if (navType === 'PUSH') bumpDepth();
    else if (navType === 'POP') popDepth();
    // REPLACE: depth unchanged
  }, [location.key, navType]);

  return null;
}
