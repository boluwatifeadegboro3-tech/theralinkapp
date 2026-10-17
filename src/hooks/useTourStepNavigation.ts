import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/** Navigate once per tour step, even when the destination consumes its query. */
export function useTourStepNavigation(visible: boolean, stepKey: string, route?: string) {
  const location = useLocation();
  const navigate = useNavigate();
  const opened = useRef<string | null>(null);

  useEffect(() => {
    if (!visible) {
      opened.current = null;
      return;
    }
    if (!route) return;
    const key = `${stepKey}:${route}`;
    if (opened.current === key) return;
    // Mark before navigating: the console consumes ?tab=... after opening it.
    // That URL cleanup must not make the tour open the same tab again.
    opened.current = key;
    if (`${location.pathname}${location.search}` !== route) navigate(route);
  }, [visible, stepKey, route, location.pathname, location.search, navigate]);
}