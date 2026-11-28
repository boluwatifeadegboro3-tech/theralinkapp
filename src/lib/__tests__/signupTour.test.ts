import { describe, expect, it } from 'vitest';
import { eligibleForSignupTour } from '../signupTour';

describe('new-signup welcome tour', () => {
  const now = Date.parse('2026-11-29T12:00:00Z');
  it('excludes accounts that existed before the new-signup-only rule', () => {
    expect(eligibleForSignupTour('2026-11-28T10:42:59Z', now)).toBe(false);
  });
  it('includes newly signed-up accounts, including delayed therapist approval', () => {
    expect(eligibleForSignupTour('2026-11-28T10:44:00Z', now)).toBe(true);
    expect(eligibleForSignupTour('2026-11-28T10:44:00Z', Date.parse('2027-01-01'))).toBe(true);
  });
  it('fails closed for unknown, invalid and future signup dates', () => {
    expect(eligibleForSignupTour(undefined, now)).toBe(false);
    expect(eligibleForSignupTour('invalid', now)).toBe(false);
    expect(eligibleForSignupTour('2027-01-01', now)).toBe(false);
  });
});