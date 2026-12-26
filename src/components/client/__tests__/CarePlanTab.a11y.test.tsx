import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';

const mockUser = vi.hoisted(() => ({ id: 'client-1' }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: mockUser }) }));

const failing = vi.hoisted(() => new Set<string>());
const rows: Record<string, unknown> = {
  client_intake_forms: null,
  therapist_treatment_plans: { updated_at: '2026-12-01T10:00:00Z' },
  therapist_coping_plans: null,
};
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => {
      const chain: Record<string, unknown> = {};
      for (const k of ['select', 'eq', 'order', 'limit']) chain[k] = () => chain;
      chain.maybeSingle = () => Promise.resolve({ data: rows[table] ?? null, error: failing.has(table) ? { message: 'offline' } : null });
      chain.or = () => Promise.resolve({ count: 2, error: null });
      return chain;
    },
  },
}));

import { CarePlanTab } from '../CarePlanTab';

describe('CarePlanTab accessibility', () => {
  it('has no axe violations with the plan rows showing, and never asks for the intake form again', async () => {
    const { container } = render(
      <CarePlanTab connectionId="conn-1" therapistUserId="t-1" therapistName="Dr Mensah" connectedAt="2026-10-01T10:00:00Z" />,
    );
    expect(await screen.findByText('2 receipts')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Your intake form' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Treatment plan/ })).toBeEnabled();
    // The coping plan is not shared yet, so it is not listed at all.
    expect(screen.queryByText('Coping plan')).not.toBeInTheDocument();
    expect(screen.queryByText('Not shared yet')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says so when the plans cannot load, instead of looking as if none were shared', async () => {
    failing.add('therapist_coping_plans');
    const { container } = render(
      <CarePlanTab connectionId="conn-1" therapistUserId="t-1" therapistName="Dr Mensah" connectedAt="2026-10-01T10:00:00Z" />,
    );
    expect(await screen.findByRole('button', { name: /try again/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    failing.clear();
  });
});
