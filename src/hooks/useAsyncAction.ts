import { useCallback, useRef, useState } from 'react';

/**
 * useAsyncAction — wraps an async handler so:
 *  - the first invocation runs immediately
 *  - subsequent taps while pending are ignored (no double-fire)
 *  - a `pending` flag is exposed for disabling buttons / showing spinners
 *  - errors are re-thrown after clearing pending state
 *
 * Usage:
 *   const [submit, submitting] = useAsyncAction(async () => { await save(); });
 *   <Button onClick={submit} disabled={submitting}>Save</Button>
 */
export function useAsyncAction<TArgs extends unknown[], TReturn>(
  handler: (...args: TArgs) => Promise<TReturn>
): [(...args: TArgs) => Promise<TReturn | undefined>, boolean] {
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);

  const run = useCallback(
    async (...args: TArgs) => {
      if (inFlight.current) return undefined;
      inFlight.current = true;
      setPending(true);
      try {
        return await handler(...args);
      } finally {
        inFlight.current = false;
        setPending(false);
      }
    },
    [handler]
  );

  return [run, pending];
}

export default useAsyncAction;
