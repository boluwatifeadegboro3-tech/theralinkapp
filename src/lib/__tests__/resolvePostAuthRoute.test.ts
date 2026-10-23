import { describe, it, expect } from 'vitest';
import { resolvePostAuthRoute } from '@/lib/auth';

describe('resolvePostAuthRoute', () => {
  it('sends unauthenticated users to /auth', () => {
    expect(resolvePostAuthRoute({ profile: null })).toBe('/auth');
  });

  it('sends a fresh client to /onboarding', () => {
    expect(
      resolvePostAuthRoute({
        profile: { onboarding_completed: false, intent_role: 'client' },
      })
    ).toBe('/onboarding');
  });

  it('sends a returning client to /dashboard', () => {
    expect(
      resolvePostAuthRoute({
        profile: { onboarding_completed: true, intent_role: 'client' },
      })
    ).toBe('/dashboard');
  });

  it('sends a therapist with a pending application to /therapist-pending', () => {
    expect(
      resolvePostAuthRoute({
        profile: { onboarding_completed: true, intent_role: 'therapist' },
        therapistApplicationStatus: 'pending',
      })
    ).toBe('/therapist-pending');
  });

  it('sends a therapist with no application to /become-therapist', () => {
    expect(
      resolvePostAuthRoute({
        profile: { onboarding_completed: false, intent_role: 'therapist' },
      })
    ).toBe('/become-therapist');
  });

  it('sends a rejected therapist to /become-therapist (never the console)', () => {
    expect(
      resolvePostAuthRoute({
        profile: { onboarding_completed: true, intent_role: 'therapist' },
        therapistApplicationStatus: 'rejected',
      })
    ).toBe('/become-therapist');
  });

  it('sends an approved onboarded therapist to /therapist', () => {
    expect(
      resolvePostAuthRoute({
        profile: { onboarding_completed: true },
        userRole: 'therapist',
        therapistApplicationStatus: 'approved',
      })
    ).toBe('/therapist');
  });

  it('sends an approved fresh therapist to /therapist/onboarding', () => {
    expect(
      resolvePostAuthRoute({
        profile: { onboarding_completed: false },
        therapistApplicationStatus: 'approved',
      })
    ).toBe('/therapist/onboarding');
  });

  it('treats approved application as therapist even without role flag', () => {
    expect(
      resolvePostAuthRoute({
        profile: { onboarding_completed: true },
        therapistApplicationStatus: 'approved',
      })
    ).toBe('/therapist');
  });

  it('sends a revoked (demoted) therapist to /therapist-pending, never the console', () => {
    expect(
      resolvePostAuthRoute({
        profile: { onboarding_completed: true, intent_role: 'therapist' },
        therapistApplicationStatus: 'revoked',
      })
    ).toBe('/therapist-pending');
  });

  // Regression: an applicant whose onboarding_completed flipped true (e.g.
  // on submit) but whose userRole hasn't become 'therapist' yet (still
  // pending/rejected/revoked) must never land on the ordinary client
  // dashboard just because onboarding_completed and base role line up.
  it('never sends a pending applicant to /dashboard even once onboarding_completed is true', () => {
    expect(
      resolvePostAuthRoute({
        profile: { onboarding_completed: true, intent_role: 'therapist' },
        userRole: 'client',
        therapistApplicationStatus: 'pending',
      })
    ).toBe('/therapist-pending');
  });
});
