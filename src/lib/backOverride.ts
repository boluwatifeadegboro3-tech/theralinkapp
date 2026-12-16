import { useEffect, useLayoutEffect, useRef } from 'react';

/**
 * Screens with their own sub-screens (a Toolkit group, an open exercise) are
 * not separate history entries. While one is open the screen registers how
 * to step back out of it, and every Back button (the top bar on computers and
 * tablets, the screen's own Back on phones) uses it first. So Back always
 * means "the screen before this one", the same as in any other app.
 */
const handlers: Array<() => void> = [];
let running = false;

/**
 * Runs the most recent registered back step; false when none is registered.
 * A screen's back step is often the ordinary history back itself (a photo
 * header's Back calling goBack). While a step runs, a nested call returns
 * false so that back goes to the previous screen instead of calling itself
 * again forever (which crashed with "Maximum call stack size exceeded").
 */
export function runBackOverride(): boolean {
  if (running) return false;
  const handler = handlers[handlers.length - 1];
  if (!handler) return false;
  running = true;
  try {
    handler();
  } finally {
    running = false;
  }
  return true;
}

export function useBackOverride(handler: (() => void) | null | undefined) {
  const ref = useRef(handler);
  useLayoutEffect(() => { ref.current = handler; });
  const active = !!handler;
  useEffect(() => {
    if (!active) return;
    const fn = () => ref.current?.();
    handlers.push(fn);
    return () => {
      const i = handlers.lastIndexOf(fn);
      if (i >= 0) handlers.splice(i, 1);
    };
  }, [active]);
}
