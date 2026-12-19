import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';

vi.mock('react-router-dom', async (orig) => ({ ...(await orig<typeof import('react-router-dom')>()), useParams: () => ({ sessionId: 'v1' }) }));
const mockUser = vi.hoisted(() => ({ id: 't-1' }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock('@/components/communication/ChatDrawer', () => ({ ChatDrawer: () => null }));
vi.mock('@/components/session/SessionClientBrief', () => ({ SessionClientBrief: () => null }));

const invoke = vi.hoisted(() => vi.fn(() => Promise.resolve({ data: { ended: true }, error: null })));
const startedNow = new Date(Date.now() - 5 * 60000).toISOString();
const rows: Record<string, unknown> = {
  therapist_client_video_sessions: { id: 'v1', therapist_client_id: 'conn-1', room_name: 'r', join_url: 'https://example.com/call', scheduled_for: startedNow, duration_minutes: 50, status: 'scheduled' },
  therapist_clients: { therapist_user_id: 't-1', client_user_id: 'client-1' },
};
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    channel: () => { const c: any = { on: () => c, subscribe: () => c }; return c; },
    removeChannel: () => {},
    functions: { invoke },
    from: (table: string) => {
      const chain: Record<string, unknown> = {};
      for (const k of ['select', 'eq']) chain[k] = () => chain;
      chain.maybeSingle = () => Promise.resolve({ data: rows[table] ?? null, error: null });
      return chain;
    },
    rpc: () => Promise.resolve({ data: [{ nickname: 'Jordan' }], error: null }),
  },
}));

import SessionRoom from '../SessionRoom';

describe('SessionRoom: ending a session early', () => {
  it('lets the therapist end the session for both people', async () => {
    const { container } = render(<SessionRoom />);
    fireEvent.click(await screen.findByRole('button', { name: /^End session$/ }));
    expect(await screen.findByRole('alertdialog', { name: /End the session for both of you/ })).toBeInTheDocument();
    expect(screen.getByText(/closes for you and Jordan/)).toBeInTheDocument();
    expect(await axe(container.ownerDocument.body)).toHaveNoViolations();

    const confirm = screen.getAllByRole('button', { name: /^End session$/ }).pop()!;
    fireEvent.click(confirm);
    await waitFor(() => expect(invoke).toHaveBeenCalledWith('video-room', { body: { video_session_id: 'v1', action: 'end' } }));
    await waitFor(() => expect(document.body.textContent).toContain('This session has ended.'));
    expect(screen.queryByRole('button', { name: /^End session$/ })).not.toBeInTheDocument();
  });
});
