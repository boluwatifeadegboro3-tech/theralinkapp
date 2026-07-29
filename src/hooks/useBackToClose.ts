import { useEffect, useRef } from 'react';

/**
 * Modern-app back behaviour for overlays. While `open` is true, pushes a
 * sentinel entry onto the history stack so the device/browser Back gesture
 * (Android hardware back, iOS edge-swipe, browser ← button) closes the
 * overlay instead of leaving the screen.
 *
 * Usage:
 *   useBackToClose(isOpen, () => setOpen(false));
 */
export function useBackToClose(open: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    let closedByPop = false;

    // Push a sentinel so popstate fires for the next back gesture.
    const state = { __tlOverlay: Date.now() };
    try {
      window.history.pushState(state, '');
    } catch {
      return;
    }

    const handler = (e: PopStateEvent) => {
      // Any back navigation while open = close the overlay.
      closedByPop = true;
      onCloseRef.current();
      // Don't navigate away — stay on the underlying screen.
      e.stopImmediatePropagation?.();
    };

    window.addEventListener('popstate', handler);

    return () => {
      window.removeEventListener('popstate', handler);
      // If the overlay closed without a back gesture, pop our sentinel.
      try {
        if (!closedByPop && window.history.state && (window.history.state as any).__tlOverlay) {
          window.history.back();
        }
      } catch {}
    };
  }, [open]);
}
