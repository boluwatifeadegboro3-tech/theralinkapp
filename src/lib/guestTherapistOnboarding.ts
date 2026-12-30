/** Local-only answers. The shared theralink_draft_ prefix is swept on sign-out. */
export const GUEST_THERAPIST_DRAFT_KEY = 'theralink_draft_therapist_onboarding_v1';
export const GUEST_THERAPIST_DRAFT_TTL_MS = 24 * 60 * 60 * 1000;
export interface GuestTherapistDraft<T> { version: 2; savedAt: number; step: number; answers: Partial<T> }
/** The application had nine pages before; where each of those now is. */
const OLD_PAGE = [1, 2, 3, 5, 6, 6, 6, 7, 7];
export const APPLICATION_PAGES = 7;
export function clearGuestTherapistDraft() {
  try { localStorage.removeItem(GUEST_THERAPIST_DRAFT_KEY); } catch { /* blocked storage */ }
}
export function writeGuestTherapistDraft<T>(answers: T, step: number, now = Date.now()) {
  try {
    localStorage.setItem(GUEST_THERAPIST_DRAFT_KEY, JSON.stringify({ version: 2, savedAt: now, step, answers }));
  } catch { /* blocked or full storage */ }
}
/** Whitelist keys and validate their shape against the form's defaults. */
export function readGuestTherapistDraft<T extends Record<string, unknown>>(defaults: T, now = Date.now()): GuestTherapistDraft<T> | null {
  try {
    const raw = localStorage.getItem(GUEST_THERAPIST_DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (d?.version === 1) { d.step = OLD_PAGE[d.step - 1]; d.version = 2; }
    if (!d || d.version !== 2 || !Number.isFinite(d.savedAt) || d.savedAt > now || now - d.savedAt >= GUEST_THERAPIST_DRAFT_TTL_MS ||
      !Number.isInteger(d.step) || d.step < 1 || d.step > APPLICATION_PAGES || !d.answers || typeof d.answers !== 'object' || Array.isArray(d.answers)) {
      clearGuestTherapistDraft(); return null;
    }
    const valid = (value: unknown, sample: unknown): boolean => {
      if (Array.isArray(sample)) return Array.isArray(value) && value.every(v => typeof v === 'string');
      if (sample && typeof sample === 'object') return !!value && typeof value === 'object' && !Array.isArray(value) &&
        Object.entries(sample).every(([key, child]) => valid((value as Record<string, unknown>)[key], child));
      return typeof value === typeof sample;
    };
    const answers: Partial<T> = {};
    for (const key of Object.keys(defaults) as (keyof T)[]) {
      if (Object.prototype.hasOwnProperty.call(d.answers, key) && valid(d.answers[key], defaults[key])) answers[key] = d.answers[key];
    }
    return { version: 2, savedAt: d.savedAt, step: d.step, answers };
  } catch { clearGuestTherapistDraft(); return null; }
}
export interface MissingTherapistItem { step: number; label: string }
/** `guest` is kept for callers; the ID and photo are required either way, because they are now added during the questions. */
export function missingTherapistItems(a: Record<string, unknown>, _guest: boolean, challengeOther: string): MissingTherapistItem[] {
  const missing: MissingTherapistItem[] = [];
  const text = (key: string) => typeof a[key] === 'string' ? (a[key] as string).trim() : '';
  const list = (key: string): string[] => Array.isArray(a[key]) ? a[key] as string[] : [];
  const need = (step: number, valid: boolean, label: string) => { if (!valid) missing.push({ step, label }); };
  need(1, !!text('title'), 'Title'); need(1, !!text('name'), 'Name');
  need(1, !!text('modality') && (a.modality !== 'Other' || !!text('modalityOther')), 'How you practise');
  need(1, !!text('clientCount') && Number.isFinite(Number(a.clientCount)) && Number(a.clientCount) >= 0 && Number(a.clientCount) <= 200, 'Current number of clients (0–200)');
  need(1, !list('challenges').includes(challengeOther) || !!text('challengeOther'), 'Describe the other challenge');
  need(2, !!text('accreditationBody'), 'Registering body'); need(2, !!text('accreditationNumber'), 'Registration number');
  need(2, !!text('yearsExperience'), 'Years of experience');
  need(2, !!text('govIdPath'), 'Government ID');
  need(2, a.agreementAccepted === true, 'Accept the therapist agreement');
  need(3, !!text('displayName'), 'Your name'); need(3, !!text('photoUrl'), 'Profile photo');
  need(3, !!text('publicModality'), 'What you are'); need(3, !!text('publicRegion'), 'Location');
  need(3, text('publicBio').length >= 50 && text('publicBio').length <= 280, 'Bio (50–280 characters)');
  need(3, text('howIWork').length >= 30, 'What therapy with you feels like (at least 30 characters)');
  need(4, list('languages').length > 0, 'Languages'); need(4, list('focusAreas').length > 0, 'At least one area you help with');
  need(4, list('availability').length > 0, 'Typical availability');
  need(5, text('educationDetails').length >= 10, 'Education (degree, institution, year)');
  need(5, text('additionalCertifications').length >= 3, 'Clinical training and certifications');
  need(6, text('welcomeMessage').length >= 20, 'Welcome message (at least 20 characters)');
  need(6, text('firstSessionExpectations').length >= 20, 'What to expect in the first session (at least 20 characters)');
  need(6, !!text('betweenSessionModel'), 'Between-session approach'); need(6, !!text('reviewCadence'), 'Review cadence');
  return missing;
}
