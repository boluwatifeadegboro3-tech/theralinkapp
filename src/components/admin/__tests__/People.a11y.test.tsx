import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';

const { state } = vi.hoisted(() => ({ state: { calls: [] as [string, unknown[]][], rpc: [] as [string, any][], error: null as unknown } }));
const people = [
  { id: 'u1', email: 'one@example.com', nickname: 'User One', strikes_count: 0, created_at: '2026-01-02T00:00:00Z', is_banned: false, suspended_until: null },
  { id: 'u2', email: 'two@example.com', nickname: null, strikes_count: 1, created_at: '2026-01-02T00:00:00Z', is_banned: true, suspended_until: null },
];
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => {
      const q: any = {};
      for (const m of ['select', 'in', 'not', 'or', 'order', 'limit', 'eq']) q[m] = (...a: unknown[]) => { state.calls.push([m, a]); return q; };
      q.maybeSingle = () => Promise.resolve({ data: people[0], error: state.error });
      q.then = (r: any) => Promise.resolve({ data: people, error: state.error }).then(r);
      return q;
    },
    rpc: (name: string, args: any) => {
      state.rpc.push([name, args]);
      return Promise.resolve({ data: [{ active_client_count: 12, open_risk_flag_count: 2, quiet_7d_count: 3, quiet_14d_count: 1 }], error: null });
    },
  },
}));

import { PeopleTab, safeSearch } from '../PeopleTab';
import { PersonPage } from '../PersonPage';

const roles = [{ user_id: 't1', role: 'therapist' }, { user_id: 'a1', role: 'admin' }];
const list = (props = {}) => <PeopleTab roles={roles} rolesFailed={false} onRetryRoles={vi.fn()} roleOf={() => 'user'} refreshKey={0} onOpen={vi.fn()} {...props} />;
const actions = () => ({
  onRoleChange: vi.fn().mockResolvedValue(undefined), onAddStrike: vi.fn().mockResolvedValue(undefined), onDeleteAccount: vi.fn().mockResolvedValue(true),
  onGrantPremium: vi.fn().mockResolvedValue(undefined), onRevokePremium: vi.fn().mockResolvedValue(undefined), onChanged: vi.fn(), onGone: vi.fn(),
});
const person = (a = actions(), role = 'user') => <PersonPage personId="u1" role={role} hasGrant={false} refreshKey={0} {...a} />;

beforeEach(() => { state.calls = []; state.rpc = []; state.error = null; });

describe('PeopleTab', () => {
  it('lists people and opens one, with no axe violations', async () => {
    const onOpen = vi.fn();
    const { container } = render(list({ onOpen }));
    fireEvent.click(await screen.findByRole('button', { name: /User One/ }));
    expect(onOpen).toHaveBeenCalledWith('u1');
    expect(screen.getByRole('button', { name: /two@example.com.*Banned/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('asks the database for each group, so nobody is missed', async () => {
    render(list());
    await screen.findByText('User One');
    fireEvent.click(screen.getByRole('tab', { name: 'Therapists' }));
    await waitFor(() => expect(state.calls).toContainEqual(['in', ['id', ['t1']]]));
    fireEvent.click(screen.getByRole('tab', { name: 'Staff' }));
    await waitFor(() => expect(state.calls).toContainEqual(['in', ['id', ['a1']]]));
    fireEvent.click(screen.getByRole('tab', { name: 'Clients' }));
    await waitFor(() => expect(state.calls).toContainEqual(['not', ['id', 'in', '(t1,a1)']]));
  });

  it('says a failed read failed, never that no one was found', async () => {
    state.error = { message: 'no' };
    render(list());
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('No one found.')).not.toBeInTheDocument();
  });

  it('keeps filter characters out of a search', () => {
    expect(safeSearch('a,b)(%*"c')).not.toMatch(/[,()%*"]/);
  });
});

describe('PersonPage', () => {
  it('has no axe violations, on the page and in each window', async () => {
    const { container } = render(person());
    await screen.findByRole('heading', { name: 'User One' });
    expect(await axe(container)).toHaveNoViolations();
    for (const [row, kind] of [[/^Role/, 'dialog'], [/^Free access/, 'dialog'], [/^Pause account/, 'dialog'], [/^Warnings given/, 'alertdialog'], [/^Delete Account/, 'alertdialog']] as const) {
      fireEvent.click(screen.getByRole('button', { name: row }));
      const box = await screen.findByRole(kind);
      expect(await axe(box)).toHaveNoViolations();
      fireEvent.keyDown(box, { key: 'Escape' });
      await waitFor(() => expect(screen.queryByRole(kind)).not.toBeInTheDocument());
    }
  });

  it('deletes only after the second yes', async () => {
    const a = actions();
    render(person(a));
    fireEvent.click(await screen.findByRole('button', { name: /^Delete Account/ }));
    expect(a.onDeleteAccount).not.toHaveBeenCalled();
    await screen.findByRole('alertdialog');
    fireEvent.click(screen.getByRole('button', { name: 'Delete Account' }));
    await waitFor(() => expect(a.onGone).toHaveBeenCalled());
  });

  it('pauses for a week', async () => {
    const a = actions();
    render(person(a));
    fireEvent.click(await screen.findByRole('button', { name: /^Pause account/ }));
    fireEvent.click(await screen.findByRole('button', { name: '7d' }));
    await waitFor(() => expect(a.onChanged).toHaveBeenCalled());
    expect(state.rpc[0]).toEqual(['admin_set_user_moderation', { p_user_id: 'u1', p_action: 'suspend', p_duration_hours: 168, p_reason: null }]);
  });

  it("shows a therapist's clients as counts only", async () => {
    const { container } = render(person(actions(), 'therapist'));
    fireEvent.click(await screen.findByRole('button', { name: /Their clients in numbers/ }));
    expect(await screen.findByText('12')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
