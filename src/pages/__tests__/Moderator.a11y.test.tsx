import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';
import Moderator from '../Moderator';

const { rpc, state, user } = vi.hoisted(() => ({ rpc: vi.fn(), state: { flagsFail: false }, user: { id: 'mod-1' } }));
const flags = [
  { id: 'f1', user_id: 'u1', reason: 'Crisis language in message', resolved: false, created_at: '2026-12-20T10:00:00Z', has_therapist: false },
  { id: 'f2', user_id: 'u2', reason: 'Said they feel unsafe', resolved: false, created_at: '2026-12-20T10:00:00Z', has_therapist: true },
];
const tables: Record<string, unknown[]> = {
  moderation_logs: [{ id: 'l1', circle_id: 'c1', user_id: 'u3', incident_type: 'other', notes: 'Talked over people.', created_at: '2026-12-20T10:00:00Z' }],
  circles_public: [{ id: 'c1', title: 'Quiet Sundays', topic: 'Loneliness', circle_label: 'Circle 1' }],
  circle_members: [{ circle_id: 'c1', status: 'active' }],
};

vi.mock('@/lib/auth', async (original) => ({ ...(await original<object>()), useAuth: () => ({ user, userRole: 'moderator', loading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc,
    from: (table: string) => {
      const reply = Promise.resolve({ data: tables[table] ?? [], error: null });
      const query: Record<string, unknown> = { then: reply.then.bind(reply) };
      for (const k of ['select', 'order', 'limit', 'in', 'eq']) query[k] = () => query;
      return query;
    },
  },
}));

describe('Moderator', () => {
  beforeEach(() => {
    state.flagsFail = false;
    rpc.mockReset().mockImplementation((name: string) => Promise.resolve(
      name === 'get_moderator_risk_flags' ? (state.flagsFail ? { data: null, error: { message: 'no' } } : { data: flags, error: null })
        : name === 'get_users_with_strikes' ? { data: [{ id: 'u3', nickname: 'Robin', strikes_count: 2 }], error: null }
        : { data: 3, error: null }));
  });

  it('lets a moderator close a flag when nobody else looks after the person', async () => {
    const { container } = render(<Moderator />);
    expect(await screen.findByText('Waiting for you: 1')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: /Crisis language in message/ }));
    const done = await screen.findByRole('button', { name: 'Mark as Resolved' });
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(done);
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('moderator_resolve_risk_flag', { p_flag_id: 'f1', p_notes: null }));
    expect(await screen.findByText('Nothing needs you right now.')).toBeInTheDocument();
  });

  it('leaves the flag to the therapist when the person has one', async () => {
    render(<Moderator />);
    fireEvent.click(await screen.findByRole('button', { name: /With their therapist/ }));
    expect(await screen.findByText('Said they feel unsafe')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mark as Resolved' })).toBeNull();
  });

  it('says so when flags could not be read, instead of showing nothing waiting', async () => {
    state.flagsFail = true;
    render(<Moderator />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('Nothing needs you right now.')).toBeNull();
  });

  it('asks before giving another warning', async () => {
    render(<Moderator />);
    fireEvent.click(await screen.findByRole('button', { name: /Warnings given/ }));
    fireEvent.click(await screen.findByRole('button', { name: /Robin/ }));
    expect(rpc).not.toHaveBeenCalledWith('moderator_add_strike', expect.anything());
    fireEvent.click(await screen.findByRole('button', { name: 'Give the warning' }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('moderator_add_strike', { p_user_id: 'u3' }));
  });
});
