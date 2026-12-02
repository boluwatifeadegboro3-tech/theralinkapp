import type { OnboardingDraft } from '@/pages/Onboarding';

/**
 * New visitors answer the questions before they have an account. Their
 * answers wait on this device (never on the server) until sign-up, then
 * the signed-in onboarding adopts them and finishes setup. Expires after a
 * day and is removed as soon as it's adopted; the theralink_draft_ prefix
 * is also swept on sign-out.
 */
export const GUEST_DRAFT_KEY = 'theralink_draft_onboarding_guest';
export const GUEST_DRAFT_TTL_MS = 24 * 60 * 60 * 1000;
export interface GuestOnboardingDraft extends OnboardingDraft {
  inviteCode?: string;
  /** Every step was answered and the safety agreement ticked. */
  ready?: boolean;
  /** Where to go after setup, e.g. Find a therapist. */
  redirectAfter?: string | null;
  savedAt: number;
}
export function safeLocalPath(path: string | null | undefined): string | null {
  if (!path || !path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return null;
  return path;
}
export function readGuestDraft(now = Date.now()): GuestOnboardingDraft | null {
  try {
    const raw = localStorage.getItem(GUEST_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GuestOnboardingDraft;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.savedAt !== 'number' || now - parsed.savedAt > GUEST_DRAFT_TTL_MS) {
      localStorage.removeItem(GUEST_DRAFT_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
export function writeGuestDraft(draft: GuestOnboardingDraft) {
  try { localStorage.setItem(GUEST_DRAFT_KEY, JSON.stringify(draft)); } catch { /* storage blocked */ }
}
export function clearGuestDraft() {
  try { localStorage.removeItem(GUEST_DRAFT_KEY); } catch { /* ignore */ }
}
/** A guest draft can finish setup on its own only when every required answer is there. */
/**
 * Every question the 5-step onboarding asks was answered: name, what's on
 * their mind, an adult age and the safety agreement. Goals and region are no
 * longer asked, so they are not required (requiring them meant setup never
 * finished by itself after sign-up and people landed back on the last step).
 */
export function isGuestDraftComplete(d: GuestOnboardingDraft | null): boolean {
  if (!d || !d.ready || d.eligibility !== true) return false;
  return (
    typeof d.firstName === 'string' && d.firstName.trim().length > 0 &&
    !!d.demoAge && d.demoAge !== 'under_18' &&
    Array.isArray(d.lifeExperiences) && d.lifeExperiences.length > 0
  );
}

