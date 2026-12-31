import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@/test/test-utils';
import { axe } from 'jest-axe';
const state = vi.hoisted(() => ({ rows: [] as { key: string; enabled: boolean }[], callbacks: [] as (() => void)[], channel: vi.fn(), remove: vi.fn(), reads: vi.fn(), signedIn: true }));
vi.unmock('@/hooks/usePauseStatus');
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: state.signedIn ? { id: 'client' } : null, userRole: 'user' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: () => ({ select: () => ({ in: async () => { state.reads(); return { data: [...state.rows], error: null }; } }) }),
  channel: (...args: unknown[]) => {
    state.channel(...args);
    return { on(_type: string, _filter: unknown, callback: () => void) { state.callbacks.push(callback); return this; }, subscribe() { return this; } };
  },
  removeChannel: state.remove,
} }));
import { PausableLink } from '@/components/layout/PausableLink';
import { PausedGate } from '@/components/layout/PausedGate';
beforeEach(() => { state.rows = []; state.callbacks = []; state.channel.mockClear(); state.remove.mockClear(); state.reads.mockClear(); state.signedIn = true; });
describe('live pause status', () => {
  it('updates cards and gates together immediately on pause and unpause, with one shared subscription', async () => {
    state.rows = [{ key: 'pause_circles', enabled: false }];
    const { container, unmount } = render(<><PausableLink to="/circles">Peer circles</PausableLink><PausableLink to="/get-help">Get help</PausableLink><PausedGate area="circles"><p>Open circles</p></PausedGate></>);
    await screen.findByText('Open circles');
    expect(state.channel).toHaveBeenCalledTimes(1);
    state.rows = [{ key: 'pause_circles', enabled: true }];
    act(() => state.callbacks[0]());
    await screen.findByRole('heading', { name: 'Paused for now' });
    expect(screen.getByRole('link', { name: /Peer circles/ })).toHaveAttribute('data-paused', 'true');
    expect(screen.getByRole('link', { name: 'Get help' })).not.toHaveAttribute('data-paused');
    expect(await axe(container)).toHaveNoViolations();
    state.rows = [{ key: 'pause_circles', enabled: false }];
    act(() => state.callbacks[1]());
    await screen.findByText('Open circles');
    expect(screen.getByRole('link', { name: 'Peer circles' })).not.toHaveAttribute('data-paused');
    unmount();
    await waitFor(() => expect(state.remove).toHaveBeenCalledTimes(1));
  });
  it('marks the Library list for clients but never an individual public read', async () => {
    state.rows = [{ key: 'pause_library', enabled: true }];
    render(<><PausableLink to="/library?topics=all">Library</PausableLink><PausableLink to="/library?guide=sleep-basics">Sleep read</PausableLink></>);
    await waitFor(() => expect(screen.getByRole('link', { name: /Library/ })).toHaveAttribute('data-paused', 'true'));
    expect(screen.getByRole('link', { name: 'Sleep read' })).not.toHaveAttribute('data-paused');
  });
  it('leaves the Library list open and unmarked for signed-out visitors', async () => {
    state.signedIn = false;
    state.rows = [{ key: 'pause_library', enabled: true }];
    render(<PausableLink to="/library">Library</PausableLink>);
    await waitFor(() => expect(state.reads).toHaveBeenCalled());
    expect(screen.getByRole('link', { name: 'Library' })).not.toHaveAttribute('data-paused');
  });
});
