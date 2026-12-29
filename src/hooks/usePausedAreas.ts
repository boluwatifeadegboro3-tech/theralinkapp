import { useMemo } from 'react';
import { useAuth } from '@/lib/auth';
import { usePauseStatus } from '@/hooks/usePauseStatus';
import { isPausedFor, pausableAreaForPath, pausedAreaIds, type PausableArea } from '@/config/pausedAreas';

/**
 * Which parts of the app an admin has paused (see src/config/pausedAreas.ts).
 * If the list cannot be read, nothing counts as paused: a part is only ever
 * closed because an admin closed it.
 */
export function usePausedAreas() {
  const { user, userRole } = useAuth();
  const { data, isLoading } = usePauseStatus();
  const paused = useMemo(() => pausedAreaIds(data), [data]);
  const viewer = useMemo(() => ({ signedIn: !!user, isAdmin: userRole === 'admin' }), [user, userRole]);
  return useMemo(() => ({
    isLoading,
    /** Paused by an admin, whoever is looking (admins see the padlock too). */
    isMarkedPaused: (path: string) => { const area = pausableAreaForPath(path); return !!area && (!area.signedInOnly || viewer.signedIn) && paused.has(area.id); },
    /** This person gets the notice instead of the screen. */
    isClosedFor: (area: PausableArea) => isPausedFor(area, paused, viewer),
  }), [isLoading, paused, viewer]);
}
