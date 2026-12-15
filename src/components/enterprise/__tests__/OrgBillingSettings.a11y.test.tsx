import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent } from '@testing-library/react';
import { render, screen } from '@/test/test-utils';

const update = vi.fn(() => ({ eq: () => Promise.resolve({ error: null }) }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => ({ update }),
    functions: { invoke: vi.fn(() => Promise.resolve({ data: null, error: null })) },
    storage: { from: () => ({}) },
    auth: { getSession: () => Promise.resolve({ data: { session: null } }) },
  },
}));

import { OrgBillingTab } from '../OrgBillingTab';
import { OrgSettingsTab } from '../OrgSettingsTab';
import { membersCsv } from '@/lib/orgMembersCsv';
import { supportHref } from '@/lib/orgSupport';

const license = { id: 'l', seat_count: 50, used_seats: 18, license_type: 'business', billing_period: 'monthly', expires_at: '2027-01-04T00:00:00Z' };
const org = { id: 'o', name: 'Northbridge Ltd', type: 'company', logo_url: null, settings: { allow_analytics_opt_out: true, require_checkin_frequency: 'weekly', custom_key: 'kept' } };
const members = [
  { user_id: 'u1', role: 'admin', joined_at: '2026-10-01T00:00:00Z', profile: { nickname: 'Ada', email: 'ada@example.com' } },
  { user_id: 'u2', role: 'member', joined_at: '2026-11-02T00:00:00Z', profile: { nickname: '=cmd', email: 'b@example.com' } },
];

describe('Organisation Billing', () => {
  it('shows the plan, billing rows and compliance documents with no violations', async () => {
    const { container } = render(<OrgBillingTab license={license} isAdmin organizationId="o" />);
    expect(screen.getByText('50 seats')).toBeInTheDocument();
    expect(screen.getByText('£349 a month')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /billing details/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /data processing agreement/i })).toHaveAttribute('href', '/dpa');
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Organisation Settings', () => {
  it('saves support details, keeps other settings and never turns on individual engagement', async () => {
    const { container } = render(<OrgSettingsTab organization={org} isAdmin onUpdate={() => {}} members={members} currentUserId="u1" onManagePeople={() => {}} />);
    expect(screen.queryByText(/engagement/i)).not.toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Weekly' })).toHaveAttribute('aria-checked', 'true');
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.change(screen.getByLabelText(/phone number or web link/i), { target: { value: '0800 030 5182' } });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
    expect(update).toHaveBeenCalledWith(expect.objectContaining({
      settings: expect.objectContaining({ custom_key: 'kept', support_line_contact: '0800 030 5182', show_individual_engagement: false }),
    }));
  });
});

describe('helpers', () => {
  it('makes a safe member spreadsheet', () => {
    const csv = membersCsv(members).split('\n');
    expect(csv[0]).toBe('Name,Email,Role,Joined');
    expect(csv[2]).toBe("'=cmd,b@example.com,member,2026-11-02");
  });
  it('turns a phone number or web address into a link', () => {
    expect(supportHref('0800 030 5182')).toBe('tel:08000305182');
    expect(supportHref('www.example.com')).toBe('https://www.example.com');
    expect(supportHref('Ask HR')).toBeNull();
  });
});
