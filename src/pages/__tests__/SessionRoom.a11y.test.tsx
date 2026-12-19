import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';

vi.mock('react-router-dom', async (orig) => ({ ...(await orig<typeof import('react-router-dom')>()), useParams: () => ({ sessionId: 'v1' }) }));
const mockUser = vi.hoisted(() => ({ id: 'client-1' }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock('@/components/communication/ChatDrawer', () => ({ ChatDrawer: () => null }));

const inTwoDays = new Date(Date.now() + 2 * 86400000).toISOString();
const rows: Record<string, unknown> = {
  therapist_client_video_sessions: { id: 'v1', therapist_client_id: 'conn-1', room_name: 'r', join_url: null, scheduled_for: inTwoDays, duration_minutes: 50, status: 'scheduled' },
  therapist_clients: { therapist_user_id: 't-1', client_user_id: 'client-1' },
};
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    channel: () => { const c: any = { on: () => c, subscribe: () => c }; return c; }, removeChannel: () => {}, 
    from: (table: string) => {
      const chain: Record<string, unknown> = {};
      for (const k of ['select', 'eq']) chain[k] = () => chain;
      chain.maybeSingle = () => Promise.resolve({ data: rows[table] ?? null, error: null });
      return chain;
    },
    rpc: () => ({ maybeSingle: () => Promise.resolve({ data: { display_name: 'Dr Ada Mensah' }, error: null }) }),
  },
}));

import SessionRoom from '../SessionRoom';

describe('SessionRoom accessibility', () => {
  it('has no axe violations before the call opens', async () => {
    const { container } = render(<SessionRoom />);
    expect(await screen.findByRole('heading', { level: 1, name: /Dr Ada Mensah/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Join video call/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Message Dr Ada Mensah/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
