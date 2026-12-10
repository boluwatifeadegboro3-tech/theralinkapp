import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: () => Promise.resolve({ data: [], error: null }),
    from: () => {
      const chain: Record<string, unknown> = {};
      for (const k of ['select', 'eq']) chain[k] = () => chain;
      chain.order = () => Promise.resolve({ data: [{ id: 'd1', organization_id: 'o', name: 'Operations', description: null }, { id: 'd2', organization_id: 'o', name: 'Sales', description: null }], error: null });
      return chain;
    },
  },
}));
import { OrgDepartmentsTab } from '../OrgDepartmentsTab';

const members = ['Sam', 'Priya'].map((n, i) => ({ id: `m${i}`, user_id: `u${i}`, role: 'member', joined_at: '2026-10-11T10:00:00Z', department_id: null, profile: { nickname: n, email: `${n}@x.test` } }));

describe('OrgDepartmentsTab', () => {
  it('shows teams and people not in a team with no axe violations', async () => {
    const { container } = render(<OrgDepartmentsTab organizationId="o" members={members as never} isAdmin onRefresh={() => {}} />);
    expect(await screen.findByText('Operations')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Priya' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Options for Sales' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
