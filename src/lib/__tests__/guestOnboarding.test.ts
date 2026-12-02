import { beforeEach, describe, expect, it } from 'vitest';
import {
  GUEST_DRAFT_KEY,
  GUEST_DRAFT_TTL_MS,
  isGuestDraftComplete,
  readGuestDraft,
  safeLocalPath,
  writeGuestDraft,
  type GuestOnboardingDraft,
} from '@/lib/guestOnboarding';

const complete: GuestOnboardingDraft = {
  step: 7, firstName: 'Ada', hasTherapist: 'no', goals: ['track_feelings'], customGoals: [],
  lifeExperiences: [{ group: 'work', items: ['burnout'] } as never], demoAge: '25_34', demoTherapyType: '',
  demoRegion: 'United Kingdom', eligibility: true, ready: true, savedAt: Date.now(),
};

describe('answers given before sign-up', () => {
  beforeEach(() => localStorage.clear());

  it('are kept for up to a day, then discarded', () => {
    writeGuestDraft({ ...complete, savedAt: 1_000 });
    expect(readGuestDraft(1_000 + GUEST_DRAFT_TTL_MS - 1)?.firstName).toBe('Ada');
    expect(readGuestDraft(1_000 + GUEST_DRAFT_TTL_MS + 1)).toBeNull();
    expect(localStorage.getItem(GUEST_DRAFT_KEY)).toBeNull();
  });

  it('only finish setup on their own when the safety agreement was ticked', () => {
    expect(isGuestDraftComplete(complete)).toBe(true);
    expect(isGuestDraftComplete({ ...complete, eligibility: false })).toBe(false);
    expect(isGuestDraftComplete({ ...complete, ready: false })).toBe(false);
    expect(isGuestDraftComplete({ ...complete, demoAge: 'under_18' })).toBe(false);
    expect(isGuestDraftComplete({ ...complete, firstName: ' ' })).toBe(false);
    expect(isGuestDraftComplete({ ...complete, lifeExperiences: [] })).toBe(false);
  });

  it('finish setup with just what the 5-step onboarding asks (no goals or region)', () => {
    expect(isGuestDraftComplete({ ...complete, goals: [], customGoals: [], demoRegion: '' })).toBe(true);
  });

  it('only return people to pages inside Theralink', () => {
    expect(safeLocalPath('/find-support')).toBe('/find-support');
    expect(safeLocalPath('//evil.example')).toBeNull();
    expect(safeLocalPath('https://evil.example')).toBeNull();
  });
});
