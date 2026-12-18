import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent } from '@/test/test-utils';

const authValue = vi.hoisted(() => ({ user: { id: 'therapist-1' } }));
const counts = vi.hoisted(() => ({ therapist_availability_slots: 0, client_invitations: 0, stripe: { connected: false, charges_enabled: false, details_submitted: false } as Record<string, unknown> }));
vi.mock('@/lib/auth', () => ({ useAuth: () => authValue }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: keyof typeof counts) => ({ select: () => ({ eq: () => Promise.resolve({ count: counts[table], error: null }) }) }),
    functions: { invoke: () => Promise.resolve({ data: counts.stripe, error: null }) },
  },
}));

import { SetupChecklist } from '../SetupChecklist';

describe('SetupChecklist', () => {
  beforeEach(() => {
    localStorage.clear();
    counts.therapist_availability_slots = 0;
    counts.client_invitations = 0;
    counts.stripe = { connected: false, charges_enabled: false, details_submitted: false };
  });

  it('shows the three setup steps for a new practice with no axe violations', async () => {
    const { container } = render(<SetupChecklist activeClientCount={0} onInviteClick={() => {}} />);
    expect(await screen.findByRole('heading', { name: 'Set up your practice' })).toBeInTheDocument();
    expect(screen.getByText('0 of 3 done. About five minutes in all.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Set hours/ })).toHaveAttribute('href', '/therapist?view=profile&section=availability');
    expect(screen.getByRole('link', { name: /^Connect/ })).toHaveAttribute('href', '/therapist?view=admin&billingTab=getting-paid');
    for (const label of ['Set your availability', 'Connect Stripe', 'Invite your first client or import your list']) expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Import list' })).toHaveAttribute('href', '/therapist?view=clients&import=1');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('ticks steps off from real data and calls invite', async () => {
    counts.therapist_availability_slots = 3;
    const onInvite = vi.fn();
    render(<SetupChecklist activeClientCount={0} onInviteClick={onInvite} />);
    expect(await screen.findByText('1 of 3 done. About five minutes in all.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Invite/ }));
    expect(onInvite).toHaveBeenCalled();
  });

  it('disappears once everything is done, and stays hidden after dismissing', async () => {
    counts.therapist_availability_slots = 2;
    counts.stripe = { connected: true, charges_enabled: true, details_submitted: true };
    const { container, unmount } = render(<SetupChecklist activeClientCount={4} onInviteClick={() => {}} />);
    await new Promise((r) => setTimeout(r, 20));
    expect(container).toBeEmptyDOMElement();
    unmount();

    counts.stripe = { connected: false, charges_enabled: false, details_submitted: false };
    render(<SetupChecklist activeClientCount={0} onInviteClick={() => {}} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Hide setup steps' }));
    expect(screen.queryByRole('heading', { name: 'Set up your practice' })).not.toBeInTheDocument();
    expect(localStorage.getItem('theralink:setup-checklist-dismissed')).toBe('1');
  });

  it('leaves out card payments where Stripe is not available', async () => {
    counts.stripe = { eligible: false, connected: false, charges_enabled: false, details_submitted: false };
    render(<SetupChecklist activeClientCount={0} onInviteClick={() => {}} />);
    expect(await screen.findByText('0 of 2 done. About five minutes in all.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Connect Stripe/ })).not.toBeInTheDocument();
  });
});
