import { useEffect, useState } from 'react';

/**
 * Shared visibility store for the mobile bottom nav.
 * Other floating elements (e.g. CaptureFab) subscribe so they slide
 * together with the nav and never overlap it.
 */
type Listener = (visible: boolean) => void;
const listeners = new Set<Listener>();
let currentVisible = true;

export function setBottomNavVisible(visible: boolean) {
  if (currentVisible === visible) return;
  currentVisible = visible;
  listeners.forEach((l) => l(visible));
}

export function useBottomNavVisibility(): boolean {
  const [visible, setVisible] = useState(currentVisible);
  useEffect(() => {
    listeners.add(setVisible);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- re-syncs with the shared module-level store (external system) in case it changed between the initial render and this effect committing
    setVisible(currentVisible);
    return () => {
      listeners.delete(setVisible);
    };
  }, []);
  return visible;
}
