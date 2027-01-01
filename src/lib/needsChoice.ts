import type { NeedId } from '@/config/needs';

/** One thing suggested for what was ticked, in the order it is done. */
export interface NeedStep { key: string; title: string; to: string }

interface Current {
  userId: string;
  ids: NeedId[];
  steps: NeedStep[];
  /** What is finished, and the one that is open now. */
  done: string[];
  at: string | null;
  /** They chose to stop before the last one. */
  stopped: boolean;
}

// What someone ticked, and how far they got, kept only in memory: never saved,
// sent, put in the address, or seen by another account on the same device.
let current: Current | null = null;
const mine = (userId: string | undefined) => (userId && current?.userId === userId ? current : null);

export const readNeeds = (userId: string | undefined): NeedId[] => mine(userId)?.ids ?? [];
export const keepNeeds = (userId: string, ids: NeedId[]) => { current = { userId, ids, steps: [], done: [], at: null, stopped: false }; };
export const clearNeeds = () => { current = null; };

/** The list as it was shown, so an exercise can name what comes after it. */
export const keepNeedSteps = (userId: string | undefined, steps: NeedStep[]) => { const now = mine(userId); if (now) now.steps = steps; };
export const openNeedStep = (userId: string | undefined, key: string | null) => { const now = mine(userId); if (now) now.at = key; };
export const stopNeeds = (userId: string | undefined) => { const now = mine(userId); if (now) { now.stopped = true; now.at = null; } };

export function needsProgress(userId: string | undefined) {
  const now = mine(userId);
  return { done: now?.done ?? [], stopped: now?.stopped ?? false };
}

/** Where someone is when the open screen is the step they started: the step after it, or null after the last. */
export function needsRun(userId: string | undefined, key?: string): { next: NeedStep | null } | null {
  const now = mine(userId);
  if (!now?.at || (key && now.at !== key)) return null;
  return { next: now.steps.find((s) => s.key !== now.at && !now.done.includes(s.key)) ?? null };
}

/** The open step is finished. Nothing happens when the person is not in the middle of one. */
export function finishNeedStep(userId: string | undefined) {
  const now = mine(userId);
  if (!now?.at) return;
  if (!now.done.includes(now.at)) now.done = [...now.done, now.at];
  now.at = null;
}

export const NEEDS_START = '/toolkit/needs/start';
