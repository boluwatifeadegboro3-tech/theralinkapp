import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useBlocker, type Blocker } from 'react-router-dom';

export interface UnsavedChangesGuard {
  blocker: Blocker;
  /** Call right before navigating away after a successful save. */
  allowNavigation: () => void;
}

/**
 * Stops in-app navigation (links, Back, browser Back) and tab closes while a
 * form holds typed work that has not been saved. Pair with
 * <UnsavedChangesDialog guard={...} /> so the person can keep editing or
 * discard. Changes to the query string on the same screen never block unless
 * `includeQuery` is set.
 *
 * `dirty` may be a function checked at the moment someone tries to leave,
 * for screens that track typing without React state.
 */
export function useUnsavedChangesGuard(
  dirty: boolean | (() => boolean),
  /** For screens whose sub-screens live in the query string: moving between them also asks.
   *  A function answers whether the next address leaves the work behind. */
  { includeQuery = false }: { includeQuery?: boolean | ((nextSearch: string) => boolean) } = {},
): UnsavedChangesGuard {
  const dirtyRef = useRef(dirty);
  const allowRef = useRef(false);
  const isDirty = useCallback(() => {
    const d = dirtyRef.current;
    return typeof d === 'function' ? d() : d;
  }, []);
  useLayoutEffect(() => {
    dirtyRef.current = dirty;
    if (dirty === true) allowRef.current = false;
  }, [dirty]);

  const shouldBlock = useCallback(
    ({ currentLocation, nextLocation }: { currentLocation: { pathname: string; search: string }; nextLocation: { pathname: string; search: string } }) =>
      !allowRef.current
      && (currentLocation.pathname !== nextLocation.pathname || (currentLocation.search !== nextLocation.search && (typeof includeQuery === 'function' ? includeQuery(nextLocation.search) : includeQuery)))
      && isDirty(),
    [isDirty, includeQuery],
  );
  const blocker = useBlocker(shouldBlock);

  const listenForUnload = typeof dirty === 'function' || dirty;
  useEffect(() => {
    if (!listenForUnload) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (allowRef.current || !isDirty()) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [listenForUnload, isDirty]);

  const allowNavigation = useCallback(() => {
    allowRef.current = true;
  }, []);

  return { blocker, allowNavigation };
}
