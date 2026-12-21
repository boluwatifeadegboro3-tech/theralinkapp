import { describe, it, expect } from 'vitest';
import { inviteAcceptError } from '../JoinTherapistInvite';

describe('therapist invitation: what the page says when connecting fails', () => {
  it('tells the client who sent it to use the therapist account, and offers to switch', () => {
    const r = inviteAcceptError('own_invite', false, 'dr@practice.com', 'client@example.com');
    expect(r.wrongAccount).toBe(true);
    expect(r.text).toContain('client who sent this invitation');
    expect(r.text).toContain('dr@practice.com');
  });

  it('names the invited address when signed in with a different one', () => {
    const r = inviteAcceptError('invited_email_required', false, 'dr@practice.com', 'other@example.com');
    expect(r.wrongAccount).toBe(true);
    expect(r.text).toContain('dr@practice.com');
    expect(r.text).toContain('other@example.com');
  });

  it('says "no longer active" only for invitations that were cancelled or declined', () => {
    expect(inviteAcceptError('cancelled', false).key).toBe('joinTherapistInvitePage.errorGeneric');
    expect(inviteAcceptError('declined', false).key).toBe('joinTherapistInvitePage.errorGeneric');
    const failed = inviteAcceptError(undefined, true);
    expect(failed.key).toBeUndefined();
    expect(failed.text).toMatch(/still open/);
  });
  it('tells a therapist on a full plan to upgrade and that the invitation stays open', () => {
    const message = inviteAcceptError('client_limit_reached', false);
    expect(message.text).toMatch(/client list is full/i);
    expect(message.text).toMatch(/upgrade/i);
    expect(message.wrongAccount).toBe(false);
  });
});
