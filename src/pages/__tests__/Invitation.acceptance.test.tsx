import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';
import '@/i18n';

const state = vi.hoisted(() => ({ legacy: false, rpc: vi.fn() }));
vi.mock('react-router-dom', async original => ({ ...await original<typeof import('react-router-dom')>(), useParams: () => ({ token: 'test-invite' }) }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'client', email: 'client@example.com' }, loading: false }) }));
vi.mock('@/hooks/usePageMeta', () => ({ usePageMeta: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: state.rpc } }));
import Invitation from '../Invitation';

beforeEach(() => {
  vi.clearAllMocks(); localStorage.clear(); sessionStorage.clear(); state.legacy = false;
  state.rpc.mockImplementation(async (name: string) => {
    if (name === 'verify_client_invitation') return { data: state.legacy ? [] : [{ invitation_id: 'email', therapist_user_id: 'therapist', therapist_display_name: 'Dr Reader', therapist_photo_url: null, therapist_modality: null, invited_email: 'client@example.com', message: null, status: 'pending', expires_at: '2030-01-01' }], error: null };
    if (name === 'lookup_invite_token') return { data: [{ therapist_user_id: 'therapist', used_by: null, expires_at: '2030-01-01' }], error: null };
    return { data: { ok: true }, error: null };
  });
});

describe('therapist invitation acceptance', () => {
  it('opening a stored email invitation including auto=1 does not accept it', async () => {
    const { container } = render(<Invitation />, { initialEntries: ['/invite/test-invite?auto=1'] });
    const accept = await screen.findByRole('button', { name: /accept invitation/i });
    expect(state.rpc.mock.calls.map(call => call[0])).toEqual(['verify_client_invitation']);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(accept);
    await waitFor(() => expect(state.rpc).toHaveBeenCalledWith('accept_client_invitation', { _token: 'test-invite' }));
  });
  it('opening a legacy link stays unconnected until the explicit acceptance click', async () => {
    state.legacy = true;
    render(<Invitation />, { initialEntries: ['/invite/test-invite'] });
    const accept = await screen.findByRole('button', { name: /accept invitation/i });
    expect(state.rpc.mock.calls.map(call => call[0])).toEqual(['verify_client_invitation', 'lookup_invite_token']);
    fireEvent.click(accept);
    await waitFor(() => expect(state.rpc).toHaveBeenCalledWith('accept_invite_token', { p_token: 'test-invite' }));
  });
  it('declining never calls an acceptance mutation', async () => {
    render(<Invitation />, { initialEntries: ['/invite/test-invite'] });
    fireEvent.click(await screen.findByRole('button', { name: /^decline$/i }));
    await waitFor(() => expect(state.rpc).toHaveBeenCalledWith('decline_client_invitation', { _token: 'test-invite' }));
    expect(state.rpc.mock.calls.some(call => call[0] === 'accept_client_invitation' || call[0] === 'accept_invite_token')).toBe(false);
  });
});