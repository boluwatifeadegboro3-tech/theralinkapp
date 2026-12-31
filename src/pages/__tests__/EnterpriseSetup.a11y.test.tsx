import { beforeEach, describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, waitFor } from '@testing-library/react';
import { render, screen } from '@/test/test-utils';

const m = vi.hoisted(() => ({
  user: null as { id: string } | null,
  profile: { data: null as unknown, error: null as unknown },
  invoke: vi.fn(), rpc: vi.fn(), navigate: vi.fn(), pay: vi.fn(),
}));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: m.user, loading: false, refreshProfile: vi.fn() }) }));
vi.mock('@/lib/goToPayment', () => ({ goToPayment: m.pay }));
vi.mock('react-router-dom', async (original) => ({ ...(await original<typeof import('react-router-dom')>()), useNavigate: () => m.navigate }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => {
      const chain: Record<string, unknown> = {};
      const self = () => chain;
      Object.assign(chain, { select: self, eq: self, maybeSingle: () => Promise.resolve(table === 'profiles' ? m.profile : { data: null, error: null }) });
      return chain;
    },
    functions: { invoke: m.invoke }, rpc: m.rpc,
  },
}));

import EnterpriseSetup from '../EnterpriseSetup';

const open = (search = '') => render(<EnterpriseSetup />, { initialEntries: [`/enterprise/setup${search}`] });
const answer = async () => {
  fireEvent.click(await screen.findByRole('button', { name: /set up an organi[sz]ation/i }));
  fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'Northbridge Ltd' } });
  fireEvent.click(screen.getByRole('radio', { name: /company/i }));
  fireEvent.click(screen.getByRole('button', { name: /continue/i }));
  fireEvent.click(screen.getByRole('radio', { name: /^50 people/i }));
};

beforeEach(() => {
  localStorage.clear();
  m.user = { id: 'u1' };
  m.profile = { data: null, error: null };
  m.invoke.mockReset(); m.rpc.mockReset(); m.navigate.mockReset(); m.pay.mockReset();
});

describe('EnterpriseSetup', () => {
  it('walks start, details and seats with no violations, showing per-person prices', async () => {
    m.invoke.mockResolvedValue({ data: { url: 'https://pay.test' }, error: null });
    const { container } = open();
    await screen.findByRole('button', { name: /set up an organi[sz]ation/i });
    expect(screen.getByRole('button', { name: 'I have an invite code' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    await answer();
    expect(screen.getByText('£6.98 per person')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: /continue to payment · £349 a month/i }));
    await waitFor(() => expect(m.pay).toHaveBeenCalledWith('https://pay.test'));
  });

  it('asks for an account before paying, and keeps the answers', async () => {
    m.user = null;
    const { container, unmount } = open();
    await answer();
    fireEvent.click(screen.getByRole('button', { name: /continue to payment/i }));
    expect(screen.getByText(/Northbridge Ltd · 50 people/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(m.navigate).toHaveBeenCalledWith('/auth?mode=signup&redirect=%2Fenterprise%2Fsetup%3Fresume%3D1');
    unmount();
    m.user = { id: 'u1' };
    open('?resume=1');
    expect(await screen.findByRole('button', { name: /continue to payment · £349 a month/i })).toBeInTheDocument();
  });

  it('an invite link opened without an account leads to one and keeps the code', async () => {
    m.user = null;
    const { container } = open('?join=1&code=NORTH24');
    expect(await screen.findByText('You are invited')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Create an account to join' }));
    expect(m.navigate).toHaveBeenCalledWith(`/auth?mode=signup&redirect=${encodeURIComponent('/enterprise/setup?join=1&invite=NORTH24')}`);
    expect(m.rpc).not.toHaveBeenCalled();
  });

  it('joins with the code once signed in, and says why when it cannot', async () => {
    m.rpc.mockResolvedValue({ error: { message: 'relation "x" does not exist' } });
    open('?join=1&code=NORTH24');
    fireEvent.click(await screen.findByRole('button', { name: /join organi[sz]ation/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to join. Please check your code and try again.');
    expect(m.rpc).toHaveBeenCalledWith('join_organization_via_invite', { p_code: 'NORTH24' });
  });

  it('never leads someone who has paid back to paying', async () => {
    m.invoke.mockResolvedValue({ data: null, error: { message: 'down' } });
    const { container } = open('?success=true&session_id=cs_1');
    expect(await screen.findByRole('heading', { name: 'Your payment went through' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /set up/i })).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    m.invoke.mockResolvedValue({ data: { success: true }, error: null });
    fireEvent.click(screen.getByRole('button', { name: 'Check again' }));
    await waitFor(() => expect(m.navigate).toHaveBeenCalledWith('/enterprise', { replace: true, state: { justCreated: true } }));
  });

  it('a failed read offers another try, never the set-up page', async () => {
    m.profile = { data: null, error: { message: 'down' } };
    open();
    const again = await screen.findByRole('button', { name: /try again/i });
    expect(screen.queryByRole('button', { name: /set up an/i })).not.toBeInTheDocument();
    m.profile = { data: { organization_id: 'o1' }, error: null };
    fireEvent.click(again);
    await waitFor(() => expect(m.navigate).toHaveBeenCalledWith('/enterprise', { replace: true }));
  });
});
