import { useEffect, useState } from 'react';

/**
 * Shared registry for the app's main scroll container.
 * Components (AppScrollContainer) register an element; consumers
 * (MobileBottomNav) subscribe via useAppScroll(). Falls back to
 * window scroll when no container is registered so the nav still
 * works on legacy pages.
 */
type El = HTMLElement | null;
let currentEl: El = null;
const listeners = new Set<(el: El) => void>();

export function registerAppScrollEl(el: El) {
  currentEl = el;
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.appScroller = el ? 'true' : 'false';
  }
  listeners.forEach((l) => l(el));
}

export function getAppScrollEl(): El {
  return currentEl;
}

export function useAppScrollEl(): El {
  const [el, setEl] = useState<El>(currentEl);
  useEffect(() => {
    listeners.add(setEl);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing React state with the module-level registry (an external system); currentEl can change outside any render via registerAppScrollEl()
    setEl(currentEl);
    return () => {
      listeners.delete(setEl);
    };
  }, []);
  return el;
}

export interface ScrollMetrics {
  scrollTop: number;
  maxScroll: number;
}

function readMetrics(el: El): ScrollMetrics {
  if (el) {
    return {
      scrollTop: Math.max(0, el.scrollTop),
      maxScroll: Math.max(0, el.scrollHeight - el.clientHeight),
    };
  }
  return {
    scrollTop: Math.max(0, window.scrollY),
    maxScroll: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
  };
}

type Handler = (m: ScrollMetrics) => void;

/**
 * Subscribe to scroll on the app's scroll container (or window fallback).
 * The handler receives current scrollTop and maxScroll. Automatically
 * re-binds when the container is registered or replaced.
 */
export function useAppScroll(handler: Handler, deps: React.DependencyList = []) {
  const el = useAppScrollEl();

  useEffect(() => {
    const target: EventTarget = el ?? window;
    let ticking = false;

    const tick = () => {
      handler(readMetrics(el));
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(tick);
      }
    };
    const onReset = () => handler(readMetrics(el));

    target.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onReset);
    document.addEventListener('visibilitychange', onReset);
    // Prime once on mount so initial state is correct.
    handler(readMetrics(el));

    return () => {
      target.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onReset);
      document.removeEventListener('visibilitychange', onReset);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [el, ...deps]);
}
