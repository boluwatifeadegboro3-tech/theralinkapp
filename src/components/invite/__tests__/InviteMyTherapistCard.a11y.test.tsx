import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn().mockResolvedValue({ data: { emailSent: true }, error: null }) }));
vi.mock('@/lib/invokeFn', () => ({ invokeFn: invoke }));

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/integrations/supabase/client', () => {
  const rows = [{ id: 'i1', therapist_name: 'Dr Lee', therapist_email: 'lee@x.com', status: 'sent', created_at: '2026-11-27', sharing_agreement_id: 'agreement-1' }];
  const q: any = { select: () => q, eq: () => q, in: () => q, order: () => q, limit: () => Promise.resolve({ data: rows }) };
  return { supabase: { from: () => q } };
});

import { InviteMyTherapistCard, SHARED_WITH_INVITED_THERAPIST } from '../InviteMyTherapistCard';

describe('InviteMyTherapistCard', () => {
  it('keeps the sharing agreement off the card until the person invites their therapist', async () => {
    const { container } = render(<InviteMyTherapistCard />);
    await screen.findByText('Dr Lee');
    for (const item of SHARED_WITH_INVITED_THERAPIST) expect(screen.queryByText(item)).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Their email'), { target: { value: 'a@b.com' } });
    const invite = screen.getByRole('button', { name: /invite my therapist/i });
    expect(invite).toBeEnabled();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('resends the stored signed invitation rather than accepting a replacement recipient', async () => {
    render(<InviteMyTherapistCard />);
    fireEvent.change(screen.getByLabelText('Their email'), { target: { value: 'another@practice.com' } });
    fireEvent.click(await screen.findByRole('button', { name: /send again/i }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith('send-client-therapist-invite', { resendInviteId: 'i1' }));
  });
});
