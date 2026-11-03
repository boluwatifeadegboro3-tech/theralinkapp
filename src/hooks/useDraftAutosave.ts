import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/auth';

/**
 * useDraftAutosave — picks up where the user left off.
 *
 * Debounced (800ms) localStorage persistence keyed by user + key. On mount,
 * if a draft exists and the current value is empty, it restores and exposes
 * `restored=true` so the UI can show a "Picked up where you left off · Discard"
 * strip. Call `discard()` to wipe the draft and reset the value.
 */
export function useDraftAutosave(
  key: string,
  value: string,
  setValue: (v: string) => void,
  options: { debounceMs?: number; minLength?: number } = {}
) {
  const { user } = useAuth();
  const { debounceMs = 800, minLength = 8 } = options;
  const [restored, setRestored] = useState(false);
  const hydratedRef = useRef(false);
  const storageKey = user ? `theralink_draft_${key}_${user.id}` : null;

  // Restore on mount (once user is known).
  useEffect(() => {
    if (!storageKey || hydratedRef.current) return;
    hydratedRef.current = true;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved && saved.length >= minLength && !value) {
        /* eslint-disable react-hooks/set-state-in-effect -- one-time restore of caller-owned state from localStorage; value/setValue live outside this hook, so this can't become a lazy useState initializer here */
        setValue(saved);
        setRestored(true);
        /* eslint-enable react-hooks/set-state-in-effect */
      }
    } catch {
      /* localStorage unavailable — silently ignore */
    }
  }, [storageKey, value, setValue, minLength]);

  // Debounced save.
  useEffect(() => {
    if (!storageKey) return;
    const handle = window.setTimeout(() => {
      try {
        if (value && value.length >= minLength) {
          window.localStorage.setItem(storageKey, value);
        } else {
          window.localStorage.removeItem(storageKey);
        }
      } catch {
        /* ignore */
      }
    }, debounceMs);
    return () => window.clearTimeout(handle);
  }, [storageKey, value, debounceMs, minLength]);

  const discard = () => {
    if (!storageKey) return;
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
    setRestored(false);
    setValue('');
  };

  const clear = () => {
    if (!storageKey) return;
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
    setRestored(false);
  };

  return { restored, discard, clear };
}
