import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent } from '@testing-library/react';
import { render, screen } from '@/test/test-utils';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' }, loading: false, refreshProfile: vi.fn() }) }));
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  const self = () => chain;
  Object.assign(chain, { select: self, eq: self, maybeSingle: () => Promise.resolve({ data: null, error: null }), single: () => Promise.resolve({ data: { organization_id: null }, error: null }) });
  return { supabase: { from: () => chain, functions: { invoke: vi.fn() }, rpc: vi.fn() } };
});

import EnterpriseSetup from '../EnterpriseSetup';

describe('EnterpriseSetup', () => {
  it('walks start, details and seats with no violations, showing per-person prices', async () => {
    const { container } = render(<EnterpriseSetup />);
    const start = await screen.findByRole('button', { name: /set up an organi[sz]ation/i });
    expect(screen.getByRole('button', { name: 'I have an invite code' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(start);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'Northbridge Ltd' } });
    fireEvent.click(screen.getByRole('radio', { name: /company/i }));
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));
    fireEvent.click(screen.getByRole('radio', { name: /^50 people/i }));
    expect(screen.getByText('£6.98 per person')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /continue to payment · £349 a month/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
