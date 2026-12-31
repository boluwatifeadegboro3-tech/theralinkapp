import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, waitFor } from '@testing-library/react';
import { render, screen } from '@/test/test-utils';

const { rpc, tables, writes } = vi.hoisted(() => ({
  rpc: vi.fn(), tables: {} as Record<string, { data: unknown; error: unknown }>, writes: [] as unknown[][],
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (...a: unknown[]) => rpc(...a),
    from: (table: string) => {
      const chain: Record<string, unknown> = {};
      for (const k of ['select', 'eq', 'order']) chain[k] = () => chain;
      for (const k of ['update', 'insert', 'delete']) chain[k] = (v: unknown) => { writes.push([table, k, v]); return chain; };
      chain.then = (ok: (v: unknown) => unknown) => Promise.resolve(tables[table] ?? { data: [], error: null }).then(ok);
      return chain;
    },
    functions: { invoke: vi.fn(() => Promise.resolve({ data: null, error: null })) },
  },
}));

import { supportHref } from '@/lib/orgSupport';
import { membersCsv } from '@/lib/orgMembersCsv';
import { OrgFirstDay, OrgHome } from '../OrgHome';
import { OrgInsightsTab } from '../OrgInsightsTab';
import { OrgMore } from '../OrgMore';
import { OrgPeople } from '../OrgPeople';

const weeks = [0, 1, 2, 3].map((i) => ({ week_start: `2026-11-${String(2 + i * 7).padStart(2, '0')}`, active_members: 3 + i, check_ins: 5 + i, tools_completed: i, avg_mood: 6.5 }));
const teams = [{ department_id: 'd1', name: 'Nursing', members: 12, active: 6 }, { department_id: 'd2', name: 'Pharmacy', members: 3, active: null }];
const org = { id: 'o', name: 'Northbridge', type: 'company', logo_url: null, settings: {} };
const license = { id: 'l', seat_count: 50, used_seats: 18, license_type: 'standard', billing_period: 'monthly', expires_at: '2027-01-15T00:00:00Z' };
const names = ['Sam', 'Priya', 'Jordan', 'Alex', 'Mei', 'Tom', 'Ola', 'Kim', 'Zed', 'Bea'];
const members = names.map((n, i) => ({ id: `m${i}`, user_id: `u${i}`, role: i ? 'member' : 'admin', joined_at: '2026-10-11T10:00:00Z', department_id: i === 1 ? 'd1' : null, profile: { nickname: n, email: `${n}@x.test` } }));
const code = { id: 'c1', code: 'NORTH4821XYZ', uses_remaining: null, expires_at: '2099-01-04T00:00:00Z' };
const none = () => {};

beforeEach(() => {
  writes.length = 0;
  for (const k of Object.keys(tables)) delete tables[k];
  tables.organization_departments = { data: [{ id: 'd1', name: 'Nursing' }], error: null };
  tables.org_invite_codes = { data: [code], error: null };
  rpc.mockReset().mockImplementation((fn: string) => Promise.resolve({ data: fn === 'org_team_activity' ? teams : weeks, error: null }));
});

describe('Organisation home', () => {
  it('says how many people used Theralink and what to do next, never a wellbeing score', async () => {
    const onPeople = vi.fn();
    const { container } = render(<OrgHome organization={org} freeSeats={32} onPeople={onPeople} onMore={none} />);
    expect(await screen.findByRole('heading', { name: 'People who used Theralink this week: 6' })).toBeInTheDocument();
    expect(screen.queryByText(/mood|stress/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Invite people/ }));
    expect(onPeople).toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says when the plan has ended, and offers to try again when numbers fail', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'licence ended' } });
    const { unmount } = render(<OrgHome organization={org} freeSeats={0} onPeople={none} onMore={none} />);
    expect(await screen.findByText(/Your plan has ended/)).toBeInTheDocument();
    unmount();
    rpc.mockResolvedValue({ data: null, error: { message: 'offline' } });
    render(<OrgHome organization={org} freeSeats={0} onPeople={none} onMore={none} />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('makes the first code by itself, once, and shows it ready to share', async () => {
    vi.stubGlobal('crypto', { getRandomValues: (a: Uint32Array) => a });
    tables.org_invite_codes = { data: [], error: null };
    const { unmount } = render(<OrgFirstDay organization={org} onPeople={none} onMore={none} />);
    // The made code is not in this made-up store, so the button stays as the way to try again.
    expect(await screen.findByRole('button', { name: 'Create invite code' })).toBeInTheDocument();
    expect(writes.filter(([table, kind]) => table === 'org_invite_codes' && kind === 'insert')).toHaveLength(1);
    unmount();
    tables.org_invite_codes = { data: [code], error: null };
    const { container } = render(<OrgFirstDay organization={org} onPeople={none} onMore={none} />);
    expect(await screen.findByText('NORTH4821XYZ')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add your support line/ })).toBeInTheDocument();
    expect(writes).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
    vi.unstubAllGlobals();
  });
});

describe('Organisation people', () => {
  it('shows the code, names and search, and keeps the only admin safe', async () => {
    const { container } = render(<OrgPeople organizationId="o" members={members} freeSeats={5} view="everyone" onView={none} onRefresh={none} />);
    expect(await screen.findByText('NORTH4821XYZ')).toBeInTheDocument();
    expect(await screen.findByText('Nursing')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Options for Sam' })).not.toBeInTheDocument();
    expect(screen.queryByText('Bea')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /See all/ }));
    expect(screen.getByText('Bea')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'pri' } });
    expect(screen.queryByText('Jordan')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('opens a team, renames it and has no axe violations', async () => {
    render(<OrgPeople organizationId="o" members={members} freeSeats={5} view="teams" onView={none} onRefresh={none} />);
    fireEvent.click(await screen.findByRole('button', { name: /Nursing/ }));
    const dialog = await screen.findByRole('dialog');
    expect(await axe(dialog)).toHaveNoViolations();
    fireEvent.change(screen.getByLabelText('Team name'), { target: { value: 'Wards' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(writes).toContainEqual(['organization_departments', 'update', { name: 'Wards' }]));
  });

  it('never shows "no teams" when teams could not be read', async () => {
    tables.organization_departments = { data: null, error: { message: 'offline' } };
    render(<OrgPeople organizationId="o" members={members} freeSeats={5} view="teams" onView={none} onRefresh={none} />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText(/Optional/)).not.toBeInTheDocument();
  });
});

describe('Organisation insights', () => {
  it('shows weeks and teams, and hides small teams', async () => {
    const { container } = render(<OrgInsightsTab organizationId="o" organizationName="Northbridge" onInvite={none} />);
    expect(await screen.findByText('Up from 3 to 5 over 3 weeks')).toBeInTheDocument();
    expect(await screen.findByText('50% active')).toBeInTheDocument();
    expect(screen.getByText('Too small to show (under 5 people)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '8 wks' })).toHaveAttribute('aria-pressed', 'true');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says there is nothing yet instead of a page of zeros', async () => {
    rpc.mockImplementation((fn: string) => Promise.resolve({ data: fn === 'org_team_activity' ? [] : weeks.map((w) => ({ ...w, active_members: 0, check_ins: 0, tools_completed: 0 })), error: null }));
    const invite = vi.fn();
    const { container } = render(<OrgInsightsTab organizationId="o" organizationName="Northbridge" onInvite={invite} />);
    expect(await screen.findByRole('heading', { name: 'Nothing to show yet' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Invite people' }));
    expect(invite).toHaveBeenCalled();
  });
});

describe('Organisation more', () => {
  it('saves only the part that changed', async () => {
    rpc.mockResolvedValue({ data: null, error: null });
    const { container } = render(<OrgMore organization={org} license={license} members={members} onRefresh={none} />);
    expect(screen.getByText(/£349 a month/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: /Support line/ }));
    expect(await axe(await screen.findByRole('dialog'))).toHaveNoViolations();
    fireEvent.change(screen.getByLabelText(/phone number or web link/i), { target: { value: '0800 030 5182' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('org_update_details', { p_org_id: 'o', p_changes: { support_line_contact: '0800 030 5182' } }));
  });

  it('puts the switch back when it did not save', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'offline' } });
    render(<OrgMore organization={org} license={license} members={members} onRefresh={none} />);
    fireEvent.click(screen.getByRole('switch'));
    await waitFor(() => expect(screen.getByRole('switch')).toBeChecked());
  });

  it('closes only after the exact name is typed', () => {
    render(<OrgMore organization={org} license={license} members={members} onRefresh={none} />);
    fireEvent.click(screen.getByRole('button', { name: 'Close this organisation' }));
    expect(screen.getByRole('button', { name: 'Close this organisation' })).toBeDisabled();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Northbridge' } });
    expect(screen.getByRole('button', { name: 'Close this organisation' })).toBeEnabled();
  });
});

describe('helpers', () => {
  it('makes a safe member spreadsheet', () => {
    const csv = membersCsv([{ role: 'member', joined_at: '2026-11-02T00:00:00Z', profile: { nickname: '=cmd', email: 'b@example.com' } }]).split('\n');
    expect(csv).toEqual(['Name,Email,Role,Joined', "'=cmd,b@example.com,member,2026-11-02"]);
  });
  it('turns a phone number or web address into a link', () => {
    expect(supportHref('0800 030 5182')).toBe('tel:08000305182');
    expect(supportHref('www.example.com')).toBe('https://www.example.com');
    expect(supportHref('Ask HR')).toBeNull();
  });
});
