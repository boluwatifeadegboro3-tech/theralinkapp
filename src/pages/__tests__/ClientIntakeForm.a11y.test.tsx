import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent } from '@testing-library/react';
import { render, screen } from '@/test/test-utils';

vi.mock('react-router-dom', async (orig) => ({ ...(await orig<typeof import('react-router-dom')>()), useParams: () => ({ connectionId: 'conn-1' }) }));
const mockUser = vi.hoisted(() => ({ id: 'client-1' }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));

const rows: Record<string, unknown> = { therapist_clients: { id: 'conn-1', therapist_user_id: 't-1' }, client_intake_forms: null };
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => {
      const chain: Record<string, unknown> = {};
      for (const k of ['select', 'eq']) chain[k] = () => chain;
      chain.maybeSingle = () => Promise.resolve({ data: rows[table] ?? null, error: null });
      return chain;
    },
    rpc: () => ({ maybeSingle: () => Promise.resolve({ data: { display_name: 'Dr Ada Mensah' }, error: null }) }),
  },
}));

import ClientIntakeForm from '../ClientIntakeForm';

describe('ClientIntakeForm accessibility', () => {
  it('has no axe violations on a required question and blocks Next until answered', async () => {
    const { container } = render(<ClientIntakeForm />);
    expect(await screen.findByLabelText('How old are you?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
    const answer = screen.getByLabelText("What's bringing you to therapy?");
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    fireEvent.change(answer, { target: { value: 'Trouble sleeping' } });
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
    expect(await axe(container)).toHaveNoViolations();
  });
});
