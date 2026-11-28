import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, waitFor } from '@/test/test-utils';

const { query, from, state } = vi.hoisted(() => {
  const state = { invites: [] as Array<Record<string, unknown>>, filters: [] as Array<[string, string, string]> };
  const query = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn(function (key: string, value: string) { state.filters.push(['eq', key, value]); return query; }),
    neq: vi.fn(function (key: string, value: string) { state.filters.push(['neq', key, value]); return query; }),
    gt: vi.fn().mockReturnThis(),
    order: vi.fn(async () => ({ data: state.invites.filter(row => state.filters.every(([op, key, value]) => op === 'eq' ? row[key] === value : row[key] !== value)) })),
    in: vi.fn(async () => ({ data: [{ id: 'therapist', public_display_name: 'Dr Reader' }] })),
  };
  return { state, query, from: vi.fn(() => query) };
});
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'me', email: 'me@example.com' } }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from, channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel: vi.fn() } }));
import { PendingInvitationsCard } from '../PendingInvitationsCard';

const base = { id: 'invite', token: 'recipient-token', status: 'pending', expires_at: '2030-01-01', created_at: '2026-01-01' };
describe('incoming invitation selection', () => {
  beforeEach(() => { vi.clearAllMocks(); state.filters = []; state.invites = []; });
  it('does not show the therapist an invitation they sent to someone else', async () => {
    state.invites = [{ ...base, invited_user_id: 'client', therapist_user_id: 'me' }];
    const visibility = vi.fn();
    render(<PendingInvitationsCard onVisibilityChange={visibility} />);
    await waitFor(() => expect(visibility).toHaveBeenCalledWith(false));
    expect(query.eq).toHaveBeenCalledWith('invited_user_id', 'me');
    expect(query.neq).toHaveBeenCalledWith('therapist_user_id', 'me');
    expect(screen.queryByText('Dr Reader')).not.toBeInTheDocument();
  });
  it('shows the real recipient their invitation with accessible review controls', async () => {
    state.invites = [{ ...base, invited_user_id: 'me', therapist_user_id: 'therapist' }];
    const { container } = render(<PendingInvitationsCard />);
    await screen.findByRole('button', { name: /Dr Reader/ });
    expect(await axe(container)).toHaveNoViolations();
  });
});