import { useCallback, useState } from 'react';

/**
 * For screens that load in an effect: put `attempt` in its dependencies, call
 * `setFailed(true)` when the read returns an error, and give `retry` to
 * <LoadFailed>. Supabase reports failed reads as `error`; it does not throw.
 */
export function useLoadAttempt() {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => {
    setFailed(false);
    setAttempt((n) => n + 1);
  }, []);
  return { failed, setFailed, attempt, retry };
}
