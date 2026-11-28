/** Existing accounts are deliberately excluded when the welcome tour changes. */
export const SIGNUP_TOUR_RELEASE = '2026-11-28T10:43:00.000Z';

export function eligibleForSignupTour(createdAt: string | null | undefined, now = Date.now()): boolean {
  if (!createdAt) return false;
  const created = Date.parse(createdAt);
  return Number.isFinite(created) && created >= Date.parse(SIGNUP_TOUR_RELEASE) && created <= now;
}