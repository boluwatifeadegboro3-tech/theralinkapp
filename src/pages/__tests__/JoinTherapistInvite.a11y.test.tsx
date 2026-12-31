import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import '@/i18n';

const answer = vi.hoisted(() => ({ value: { data: null, error: null } as { data: unknown; error: unknown } }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: null, loading: false, signOut: vi.fn() }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: async () => answer.value } }));
import JoinTherapistInvite from '../JoinTherapistInvite';

const open = () => render(<MemoryRouter initialEntries={['/join-therapist?invite=abc']}><JoinTherapistInvite /></MemoryRouter>);

describe('a client inviting their therapist', () => {
  it('says so when the invitation is missing', async () => {
    answer.value = { data: { found: false }, error: null };
    const { container } = open();
    expect(await screen.findByRole('heading', { name: "We can't find this invitation" })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('offers another try when it could not be read, then opens it', async () => {
    answer.value = { data: null, error: { message: 'offline' } };
    open();
    expect(await screen.findByRole('heading', { name: "We couldn't check this invitation" })).toBeInTheDocument();
    answer.value = { data: { found: true, status: 'sent', client_name: 'Sam', therapist_email: 't@example.com' }, error: null };
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Sam invited you to connect')).toBeInTheDocument();
  });
});
