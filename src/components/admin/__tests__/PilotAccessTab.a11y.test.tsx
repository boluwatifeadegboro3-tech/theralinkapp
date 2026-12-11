import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent } from '@testing-library/react';
import { render, screen } from '@/test/test-utils';
import { PilotAccessTab } from '../PilotAccessTab';

const rpc = vi.fn((name: string, _args?: unknown) => Promise.resolve(name === 'admin_list_pilot_therapists'
  ? { data: [
      { therapist_id: 't1', name: 'Dr Ada Mensah', email: 'ada@example.com', tier: 'free', pilot_tier: null, pilot_ends_at: null, pilot_note: null },
      { therapist_id: 't2', name: 'Sam Okafor', email: 'sam@example.com', tier: 'pro', pilot_tier: 'pro', pilot_ends_at: '2099-03-01T23:59:59Z', pilot_note: 'Cohort 1' },
    ], error: null }
  : { data: null, error: null }));

vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (n: string, a?: unknown) => rpc(n, a) } }));

describe('PilotAccessTab', () => {
  it('lists therapists, shows active pilots and opens the grant form, with no axe violations', async () => {
    const { container } = render(<PilotAccessTab />);
    expect(await screen.findByText('Dr Ada Mensah')).toBeInTheDocument();
    expect(screen.getByText(/Pilot Pro until/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Give pilot access' }));
    expect(screen.getByLabelText('Free until')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(rpc).toHaveBeenCalledWith('admin_set_pilot_access', expect.objectContaining({ p_therapist_id: 't1', p_tier: 'pro' }));
  });
});
