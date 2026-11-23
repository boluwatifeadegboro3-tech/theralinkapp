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
 * discard. Changes to the query string on the same screen never block.
 */
export function useUnsavedChangesGuard(dirty: boolean): UnsavedChangesGuard {
  const dirtyRef = useRef(dirty);
  const allowRef = useRef(false);
  useLayoutEffect(() => {
    dirtyRef.current = dirty;
    if (dirty) allowRef.current = false;
  }, [dirty]);

  const shouldBlock = useCallback(
    ({ currentLocation, nextLocation }: { currentLocation: { pathname: string }; nextLocation: { pathname: string } }) =>
      dirtyRef.current && !allowRef.current && currentLocation.pathname !== nextLocation.pathname,
    [],
  );
  const blocker = useBlocker(shouldBlock);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (allowRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const allowNavigation = useCallback(() => {
    allowRef.current = true;
  }, []);

  return { blocker, allowNavigation };
}
