import { useCallback, useEffect, useState } from 'react';
import { suggestCountryCode } from '@/config/crisisResources';

const STORAGE_KEY = 'theralink_crisis_country';

/**
 * Stores only a user-confirmed country code. No precise location is ever
 * requested or stored. The browser locale can suggest a country, but the
 * suggestion is never treated as confirmed until the user picks it.
 */
export function useCrisisCountry() {
  const [country, setCountryState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading localStorage, an external system, not derivable during render
      if (stored) setCountryState(stored.toUpperCase());
    } catch {
      /* storage unavailable — fall back to asking every time */
    }
    setReady(true);
  }, []);

  const setCountry = useCallback((code: string | null) => {
    setCountryState(code ? code.toUpperCase() : null);
    try {
      if (code) localStorage.setItem(STORAGE_KEY, code.toUpperCase());
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  return {
    country,
    setCountry,
    /** Unconfirmed hint from the browser locale. */
    suggestion: suggestCountryCode(),
    ready,
  };
}
