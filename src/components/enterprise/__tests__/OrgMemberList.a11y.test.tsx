import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent } from '@testing-library/react';
import { render, screen } from '@/test/test-utils';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({}) } }));
import { OrgMemberList } from '../OrgMemberList';

const names = ['Sam', 'Priya', 'Jordan', 'Alex', 'Mei', 'Tom'];
const members = names.map((n, i) => ({ id: `m${i}`, user_id: `u${i}`, role: i === 0 ? 'admin' : 'member', joined_at: '2026-10-11T10:00:00Z', profile: { nickname: n, email: `${n}@x.test` } }));

describe('OrgMemberList', () => {
  it('lists people with search and has no axe violations', async () => {
    const { container } = render(<OrgMemberList members={members} isAdmin organizationId="o" onRefresh={() => {}} />);
    expect(screen.getByText('6 people')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search by name' }), { target: { value: 'pri' } });
    expect(screen.getByText('Priya')).toBeInTheDocument();
    expect(screen.queryByText('Jordan')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
