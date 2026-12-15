import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import TherapistPending from '../TherapistPending';

let mockStatus = 'pending';
vi.mock('@/lib/auth', () => ({
  useAuth: () => ({ user: { id: 'u1', email: 'dr@example.com' }, signOut: vi.fn(), loading: false }),
}));
vi.mock('@/hooks/useTherapistApplicationStatus', () => ({
  useTherapistApplicationStatus: () => ({ status: mockStatus, rejectionReason: 'Licence number did not match', loading: false, refetch: vi.fn() }),
}));
vi.mock('@/integrations/supabase/client', () => {
  const ch = { on: () => ch, subscribe: () => ch };
  return { supabase: { channel: () => ch, removeChannel: vi.fn() } };
});

const renderPage = () => render(<MemoryRouter><TherapistPending /></MemoryRouter>);

describe('TherapistPending', () => {
  it('shows the progress tracker while under review, with no violations', async () => {
    mockStatus = 'pending';
    const { container } = renderPage();
    expect(screen.getByRole('heading', { level: 1, name: /checking your details/i })).toBeInTheDocument();
    expect(screen.getByText('Application sent')).toBeInTheDocument();
    expect(screen.getByText('dr@example.com')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try it as a client/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /sign out/i })).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows the reason and reapply button when not approved, with no violations', async () => {
    mockStatus = 'rejected';
    const { container } = renderPage();
    expect(screen.getByText('Licence number did not match')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /apply/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
