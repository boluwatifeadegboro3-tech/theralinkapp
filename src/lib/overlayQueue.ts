import { useEffect, useState } from 'react';

/**
 * One pop-up at a time.
 *
 * Several dashboard prompts (the welcome tour, the two-week re-tune, the
 * week-four reflection) can all become due on the same visit. Stacking them
 * looks broken and makes the one underneath unclickable, so each registers a
 * claim here and only the highest-priority claim is allowed on screen. When
 * that one is answered or dismissed its claim disappears and the next takes
 * its turn.
 */
const claims = new Map<string, number>();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function topClaim(): string | null {
  let bestId: string | null = null;
  let bestPriority = -Infinity;
  for (const [id, priority] of claims) {
    if (priority > bestPriority) {
      bestPriority = priority;
      bestId = id;
    }
  }
  return bestId;
}

/**
 * @param id        stable name for this overlay
 * @param priority  higher wins when more than one is due
 * @param wants     whether this overlay would like to be shown right now
 * @returns         whether it may actually be shown
 */
export function useOverlaySlot(id: string, priority: number, wants: boolean): boolean {
  const [, force] = useState(0);

  useEffect(() => {
    const listener = () => force((n) => n + 1);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  useEffect(() => {
    if (wants) claims.set(id, priority);
    else claims.delete(id);
    emit();
    return () => {
      claims.delete(id);
      emit();
    };
  }, [id, priority, wants]);

  if (!wants) return false;
  const top = topClaim();
  return top === null || top === id;
}

export const OVERLAY_PRIORITY = {
  requiredProfile: 110,
  tour: 100,
  subscriptionSuccess: 90,
  day14: 40,
  week4: 30,
} as const;
