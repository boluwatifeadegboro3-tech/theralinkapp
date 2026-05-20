import { useEffect, useState } from 'react';

/**
 * Detects whether the app is running as an installed standalone PWA
 * (iOS home-screen launch or Android/desktop installed app).
 * Also mirrors the state to a `data-standalone` attribute on <html>
 * so global styles can hook into it if needed.
 */
export function useStandalone(): boolean {
  const [standalone, setStandalone] = useState<boolean>(() => detect());

  useEffect(() => {
    const mql = window.matchMedia('(display-mode: standalone)');
    const update = () => {
      const next = detect();
      setStandalone(next);
      document.documentElement.dataset.standalone = next ? 'true' : 'false';
    };
    update();
    mql.addEventListener?.('change', update);
    return () => mql.removeEventListener?.('change', update);
  }, []);

  return standalone;
}

function detect(): boolean {
  if (typeof window === 'undefined') return false;
  const mm = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  // iOS Safari exposes navigator.standalone
  const ios = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return mm || ios;
}
