import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
import { SharingChoicePrompt } from '../SharingChoicePrompt';

let state: { data: unknown; error: unknown };
let save: { data: unknown; error: unknown };
beforeEach(() => {
  sessionStorage.clear();
  state = { data: { decided: false, connected: true, has_saved: true }, error: null };
  save = { data: { check_ins: true }, error: null };
  rpc.mockReset().mockImplementation(async (name: string) => (name === 'choose_sharing' ? save : state));
});
const answers = () => rpc.mock.calls.filter((c) => c[0] === 'choose_sharing').map((c) => c[1]);

describe('asking before sharing', () => {
  it('asks with nothing ticked, and shares only what was ticked', async () => {
    const { baseElement } = render(<SharingChoicePrompt pathname="/dashboard" />);
    const boxes = await screen.findAllByRole('checkbox');
    expect(boxes).toHaveLength(3);
    boxes.forEach((b) => expect(b).not.toBeChecked());
    expect(screen.getByText(/may get a safety alert, even if you keep your entries private/)).toBeInTheDocument();
    expect(await axe(baseElement)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('checkbox', { name: /Check-ins/ }));
    // What is already saved is a separate choice, off to begin with.
    expect(screen.getByRole('checkbox', { name: /already saved/ })).not.toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Share what I ticked' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(answers()).toEqual([{ p_check_ins: true, p_practices: false, p_moments: false, p_include_saved: false }]);
  });

  it('never includes saved entries once everything is unticked again', async () => {
    render(<SharingChoicePrompt pathname="/dashboard" />);
    const checkIns = await screen.findByRole('checkbox', { name: /Check-ins/ });
    fireEvent.click(checkIns);
    fireEvent.click(screen.getByRole('checkbox', { name: /already saved/ }));
    fireEvent.click(checkIns);
    fireEvent.click(screen.getByRole('button', { name: 'Keep everything private' }));
    await waitFor(() => expect(answers()).toEqual([{ p_check_ins: false, p_practices: false, p_moments: false, p_include_saved: false }]));
  });

  it('says so and stays open when the answer does not save', async () => {
    save = { data: null, error: { message: 'x' } };
    render(<SharingChoicePrompt pathname="/dashboard" />);
    fireEvent.click(await screen.findByRole('checkbox', { name: /Check-ins/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Share what I ticked' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('nothing is shared');
    expect(screen.getByRole('checkbox', { name: /Check-ins/ })).toBeChecked();
  });

  it('"Decide later" shares nothing and does not nag again in the same visit', async () => {
    const { unmount } = render(<SharingChoicePrompt pathname="/dashboard" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Decide later' }));
    expect(answers()).toEqual([]);
    unmount();
    rpc.mockClear();
    render(<SharingChoicePrompt pathname="/my-therapist" />);
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each([
    ['already decided', { decided: true, connected: true, has_saved: true }, '/dashboard'],
    ['no therapist yet', { decided: false, connected: false, has_saved: true }, '/dashboard'],
    ['a database that does not ask yet', null, '/dashboard'],
    ['another screen', { decided: false, connected: true, has_saved: true }, '/get-help'],
  ])('does not ask: %s', async (_n, data, path) => {
    state = { data, error: data ? null : { code: 'PGRST202' } };
    render(<SharingChoicePrompt pathname={path} />);
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
