import { beforeEach, describe, expect, it } from 'vitest';
import { clearGuestTherapistDraft, GUEST_THERAPIST_DRAFT_KEY, GUEST_THERAPIST_DRAFT_TTL_MS, readGuestTherapistDraft, writeGuestTherapistDraft, missingTherapistItems } from '../guestTherapistOnboarding';
const defaults = { name: '', languages: ['English'], slidingScale: false };
describe('guest therapist draft', () => {
  beforeEach(() => localStorage.clear());
  it('roundtrips answers and expires at one day', () => {
    writeGuestTherapistDraft({ ...defaults, name: 'Ada' }, 3, 1000);
    expect(readGuestTherapistDraft(defaults, 1001)?.answers.name).toBe('Ada');
    expect(readGuestTherapistDraft(defaults, 1000 + GUEST_THERAPIST_DRAFT_TTL_MS)).toBeNull();
    expect(localStorage.getItem(GUEST_THERAPIST_DRAFT_KEY)).toBeNull();
  });
  it('can be cleared after adoption and participates in sign-out cleanup', () => {
    expect(GUEST_THERAPIST_DRAFT_KEY.startsWith('theralink_draft_')).toBe(true);
    writeGuestTherapistDraft(defaults, 9); clearGuestTherapistDraft();
    expect(readGuestTherapistDraft(defaults)).toBeNull();
  });
  it('rejects invalid envelopes and malformed answers', () => {
    for (const raw of ['{', JSON.stringify({ version: 2 }), JSON.stringify({ version: 1, savedAt: 2000, step: 10, answers: {} })]) {
      localStorage.setItem(GUEST_THERAPIST_DRAFT_KEY, raw);
      expect(readGuestTherapistDraft(defaults, 1000)).toBeNull();
    }
    writeGuestTherapistDraft({ name: 7, languages: [9], slidingScale: 'yes', injected: true }, 2, 1000);
    expect(readGuestTherapistDraft(defaults, 1001)?.answers).toEqual({});
  });
  it('asks for the ID and photo during the questions, before an account exists too', () => {
    const guest = missingTherapistItems({}, true, 'Other').map(x => x.label);
    const member = missingTherapistItems({}, false, 'Other').map(x => x.label);
    expect(guest).toContain('Government ID'); expect(guest).toContain('Profile photo');
    expect(missingTherapistItems({ govIdPath: 'passport.pdf', photoUrl: 'blob:photo' }, true, 'Other').map(x => x.label)).not.toContain('Government ID');
    expect(member).toContain('Government ID'); expect(member).toContain('Profile photo');
    expect(guest).toContain('What therapy with you feels like (at least 30 characters)');
  });
});
