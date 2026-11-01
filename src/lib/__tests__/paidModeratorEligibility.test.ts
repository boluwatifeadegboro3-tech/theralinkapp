import { describe, it, expect } from 'vitest';
import { isPaidModeratorEligible } from '../therapistSubscription';

describe('paid moderator programme eligibility', () => {
  it('requires a Pro plan', () => {
    expect(isPaidModeratorEligible('pro')).toBe(true);
    expect(isPaidModeratorEligible('enterprise')).toBe(true);
    expect(isPaidModeratorEligible('starter')).toBe(false);
    expect(isPaidModeratorEligible('free')).toBe(false);
    expect(isPaidModeratorEligible(undefined)).toBe(false);
  });
});
