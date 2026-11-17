/**
 * "Come back tomorrow" on Today's Focus: remembered per account for the
 * current local day only, so the hero and the steps card agree and the
 * resting state never carries over to tomorrow's fresh steps.
 */
export const FOCUS_REST_EVENT = 'theralink:focus-rest';
const key = (userId: string) => `theralink_focus_rest_${userId}`;
export const todayStamp = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

export function isRestingToday(userId: string | undefined | null, now = new Date()): boolean {
  if (!userId) return false;
  try { return localStorage.getItem(key(userId)) === todayStamp(now); } catch { return false; }
}

export function setRestingToday(userId: string | undefined | null, resting: boolean) {
  if (!userId) return;
  try {
    if (resting) localStorage.setItem(key(userId), todayStamp());
    else localStorage.removeItem(key(userId));
  } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(FOCUS_REST_EVENT));
}
