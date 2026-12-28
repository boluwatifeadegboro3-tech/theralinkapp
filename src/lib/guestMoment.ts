import { saveMomentCheckIn } from '@/lib/momentCheckIn';

/**
 * A visitor without an account who taps "Keep it, free" after a Moment. Only
 * then is it written down, on this device alone, until they reach Home with an
 * account; it is saved to their history once and removed. It lasts a day, and
 * the theralink_draft_ prefix means signing out removes it too.
 */
export const GUEST_MOMENT_KEY = 'theralink_draft_moment_guest';
const TTL_MS = 24 * 60 * 60 * 1000;

export interface GuestMoment {
  momentId: string;
  /** What they did and wrote, as it will read in their history. */
  text: string;
  helped: 'better' | 'same' | null;
  savedAt: number;
}

export function keepGuestMoment(moment: Omit<GuestMoment, 'savedAt'>): void {
  try { localStorage.setItem(GUEST_MOMENT_KEY, JSON.stringify({ ...moment, savedAt: Date.now() })); } catch { /* storage blocked */ }
}

function takeGuestMoment(): GuestMoment | null {
  try {
    const raw = localStorage.getItem(GUEST_MOMENT_KEY);
    localStorage.removeItem(GUEST_MOMENT_KEY);
    const saved = raw ? JSON.parse(raw) as GuestMoment : null;
    if (!saved || typeof saved.momentId !== 'string' || typeof saved.text !== 'string' || typeof saved.savedAt !== 'number') return null;
    return Date.now() - saved.savedAt > TTL_MS ? null : saved;
  } catch { return null; }
}

/** Moves the kept Moment into the account. True when it was saved; a failed save stays for next time. */
export async function adoptGuestMoment(userId: string): Promise<boolean> {
  // Taken before saving, so two screens opening at once cannot save it twice.
  const kept = takeGuestMoment();
  if (!kept) return false;
  try {
    const { error } = await saveMomentCheckIn({ userId, momentType: kept.momentId, freeText: kept.text, helpedResponse: kept.helped ?? undefined });
    if (!error) return true;
  } catch { /* put back below */ }
  try { localStorage.setItem(GUEST_MOMENT_KEY, JSON.stringify(kept)); } catch { /* storage blocked */ }
  return false;
}
