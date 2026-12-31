import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';
import '@/i18n';

const state = vi.hoisted(() => ({ legacy: false, rpc: vi.fn(), user: { id: 'client', email: 'client@example.com' } as { id: string; email: string } | null }));
vi.mock('react-router-dom', async original => ({ ...await original<typeof import('react-router-dom')>(), useParams: () => ({ token: 'test-invite' }) }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: state.user, loading: false }) }));
vi.mock('@/hooks/usePageMeta', () => ({ usePageMeta: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: state.rpc } }));
import Invitation from '../Invitation';

beforeEach(() => {
  vi.clearAllMocks(); localStorage.clear(); sessionStorage.clear(); state.legacy = false; state.user = { id: 'client', email: 'client@example.com' };
  state.rpc.mockImplementation(async (name: string) => {
    if (name === 'verify_client_invitation') return { data: state.legacy ? [] : [{ invitation_id: 'email', therapist_user_id: 'therapist', therapist_display_name: 'Dr Reader', therapist_photo_url: null, therapist_modality: null, invited_email: 'client@example.com', message: null, status: 'pending', expires_at: '2030-01-01' }], error: null };
    if (name === 'lookup_invite_token') return { data: [{ therapist_user_id: 'therapist', used_by: null, expires_at: '2030-01-01' }], error: null };
    return { data: { ok: true }, error: null };
  });
});

describe('invitation identity checks', () => {
  it('rechecks identity after sign-in without connecting automatically', async () => {
    state.user = null;
    const view = render(<Invitation />, { initialEntries: ['/invite/test-invite'] });
    await screen.findByRole('button', { name: 'Create my free account' });
    state.user = { id: 'client', email: 'client@example.com' };
    view.rerender(<Invitation />);
    await screen.findByRole('button', { name: /accept invitation/i });
    expect(state.rpc.mock.calls.filter(call => call[0] === 'verify_client_invitation')).toHaveLength(2);
    expect(state.rpc.mock.calls.some(call => call[0].startsWith('accept_'))).toBe(false);
  });
  it('does not offer acceptance to an account with a different email', async () => {
    state.user = { id: 'other-client', email: 'other@example.com' };
    const { container } = render(<Invitation />, { initialEntries: ['/invite/test-invite'] });
    await screen.findByRole('button', { name: /sign out.*continue/i });
    expect(screen.queryByRole('button', { name: /accept invitation/i })).not.toBeInTheDocument();
    expect(state.rpc.mock.calls.some(call => call[0].startsWith('accept_'))).toBe(false);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('therapist invitation acceptance', () => {
  it('opening a stored email invitation including auto=1 does not accept it', async () => {
    const { container } = render(<Invitation />, { initialEntries: ['/invite/test-invite?auto=1'] });
    const accept = await screen.findByRole('button', { name: /accept invitation/i });
    expect(state.rpc.mock.calls.map(call => call[0]).filter(name => !['get_sharing_default_since', 'get_my_sharing_choice'].includes(name))).toEqual(['verify_client_invitation']);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(accept);
    await waitFor(() => expect(state.rpc).toHaveBeenCalledWith('accept_client_invitation', { _token: 'test-invite' }));
  });
  it('opening a legacy link stays unconnected until the explicit acceptance click', async () => {
    state.legacy = true;
    render(<Invitation />, { initialEntries: ['/invite/test-invite'] });
    const accept = await screen.findByRole('button', { name: /accept invitation/i });
    expect(state.rpc.mock.calls.map(call => call[0]).filter(name => !['get_sharing_default_since', 'get_my_sharing_choice'].includes(name))).toEqual(['verify_client_invitation', 'lookup_invite_token']);
    fireEvent.click(accept);
    await waitFor(() => expect(state.rpc).toHaveBeenCalledWith('accept_invite_token', { p_token: 'test-invite' }));
  });
  it('asks what to share straight after accepting, before anything else', async () => {
    const base = state.rpc.getMockImplementation()!;
    state.rpc.mockImplementation(async (name: string, args: unknown) => (name === 'get_my_sharing_choice' ? { data: { decided: false, connected: true, has_saved: true }, error: null } : base(name, args)));
    const { container } = render(<Invitation />, { initialEntries: ['/invite/test-invite'] });
    fireEvent.click(await screen.findByRole('button', { name: /accept invitation/i }));
    expect(await screen.findByRole('checkbox', { name: /Check-ins/ })).not.toBeChecked();
    expect(await axe(container)).toHaveNoViolations();
    expect(screen.queryByRole('button', { name: 'Do my first check-in' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Keep everything private' }));
    expect(await screen.findByRole('button', { name: 'Do my first check-in' })).toBeInTheDocument();
    expect(state.rpc).toHaveBeenCalledWith('choose_sharing', { p_check_ins: false, p_practices: false, p_moments: false, p_include_saved: false });
  });
  it('declining never calls an acceptance mutation', async () => {
    render(<Invitation />, { initialEntries: ['/invite/test-invite'] });
    fireEvent.click(await screen.findByRole('button', { name: /^decline$/i }));
    await waitFor(() => expect(state.rpc).toHaveBeenCalledWith('decline_client_invitation', { _token: 'test-invite' }));
    expect(state.rpc.mock.calls.some(call => call[0] === 'accept_client_invitation' || call[0] === 'accept_invite_token')).toBe(false);
  });
  it('shows the message and what is shared, with no accessibility violations', async () => {
    state.rpc.mockImplementation(async (name: string) => name === 'verify_client_invitation'
      ? { data: [{ invitation_id: 'email', therapist_user_id: 'therapist', therapist_display_name: 'Dr Reader', therapist_photo_url: null, therapist_modality: 'CBT', invited_email: 'client@example.com', message: 'Looking forward to working together.', status: 'pending', expires_at: '2030-01-01' }], error: null }
      : { data: { ok: true }, error: null });
    const { container } = render(<Invitation />, { initialEntries: ['/invite/test-invite'] });
    await screen.findByRole('button', { name: /accept invitation/i });
    expect(screen.getByText('Looking forward to working together.')).toBeInTheDocument();
    expect(await screen.findByText('They see what you share')).toBeInTheDocument();
    expect(screen.getByText('Thera chats stay private')).toBeInTheDocument();
    expect(screen.getByText(/stop any time/i)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('invitations that cannot be used', () => {
  const answer = (row: Record<string, unknown> | null, error: unknown = null) => state.rpc.mockImplementation(async (name: string) => {
    if (name === 'verify_client_invitation') return { data: row ? [{ therapist_user_id: 'therapist', therapist_display_name: 'Dr Reader', invited_email: 'client@example.com', ...row }] : [], error };
    return { data: [], error: null };
  });
  it.each([
    ['missing', null, "We can't find this invitation", 'Open the link again from the email, or ask for a new one.'],
    ['expired', { status: 'expired' }, 'This invitation has run out', 'Ask Dr Reader to send you a new one.'],
  ])('says what to do when it is %s', async (_, row, title, body) => {
    answer(row);
    const { container } = render(<Invitation />, { initialEntries: ['/invite/test-invite'] });
    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument();
    expect(screen.getByText(body)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Write to us' })).toHaveAttribute('href', '/contact');
    expect(await axe(container)).toHaveNoViolations();
  });
  it('never calls a failed request a missing invitation, and tries again', async () => {
    answer(null, { message: 'offline' });
    render(<Invitation />, { initialEntries: ['/invite/test-invite'] });
    expect(await screen.findByRole('heading', { name: "We couldn't check this invitation" })).toBeInTheDocument();
    answer({ status: 'expired' });
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'This invitation has run out' })).toBeInTheDocument();
  });
});
