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

import { InviteMyTherapistCard } from '../InviteMyTherapistCard';

describe('InviteMyTherapistCard', () => {
  it('lists who was invited and leads to the one page that asks for their details', async () => {
    const { container } = render(<InviteMyTherapistCard />);
    await screen.findByText('Dr Lee');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Invite your therapist' })).toHaveAttribute('href', '/client-sharing-agreement');
    expect(await axe(container)).toHaveNoViolations();
  });
  it('resends the stored signed invitation', async () => {
    render(<InviteMyTherapistCard />);
    fireEvent.click(await screen.findByRole('button', { name: /send again/i }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith('send-client-therapist-invite', { resendInviteId: 'i1' }));
  });
});
