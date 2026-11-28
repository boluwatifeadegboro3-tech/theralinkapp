import { describe, expect, it } from 'vitest';
import { dailyInvitation } from '../../../supabase/functions/_shared/daily-invitation';

describe('daily invitations', () => {
  it('rotates every day for fourteen days rather than repeating the same invitation', () => {
    const invitations = Array.from({ length: 14 }, (_, day) => dailyInvitation(new Date(Date.UTC(2026, 10, 1 + day))));
    expect(new Set(invitations.map(item => item.subject)).size).toBe(14);
    expect(new Set(invitations.map(item => item.heading)).size).toBe(14);
  });
  it('retries of the same dated notification use the same invitation', () => {
    expect(dailyInvitation('2026-11-28T09:00:00Z')).toEqual(dailyInvitation('2026-11-28T23:00:00Z'));
  });
});