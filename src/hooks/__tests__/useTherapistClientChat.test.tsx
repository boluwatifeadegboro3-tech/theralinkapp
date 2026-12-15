import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';

const rows: Record<string, { id: string; content: string }[]> = {
  a: [{ id: 'a1', content: 'Hello from A' }],
  b: [{ id: 'b1', content: 'Hello from B' }],
};
const fetchCount = { n: 0 };

const stable = vi.hoisted(() => ({ user: { id: 'u1' }, toast: () => {}, t: (k: string) => k }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: stable.user }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: stable.toast }) }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: stable.t }) }));
vi.mock('@/integrations/supabase/client', () => {
  const channel = { on: () => channel, subscribe: () => channel };
  return {
    supabase: {
      rpc: vi.fn(async () => ({ data: false })),
      channel: () => channel,
      removeChannel: vi.fn(),
      from: () => ({
        select: () => ({
          eq: (_col: string, id: string) => ({
            order: async () => {
              fetchCount.n += 1;
              return { data: (rows[id] ?? []).map((r) => ({ ...r, therapist_client_id: id, sender_id: 'x', read_at: null, created_at: new Date().toISOString() })), error: null };
            },
          }),
        }),
        update: () => ({ in: async () => ({ error: null }) }),
      }),
    },
  };
});

import { useTherapistClientChat } from '../useTherapistClientChat';

describe('useTherapistClientChat', () => {
  beforeEach(() => { fetchCount.n = 0; });

  it('never shows the previous conversation after switching', async () => {
    const { result, rerender } = renderHook(({ id }) => useTherapistClientChat({ therapistClientId: id }), { initialProps: { id: 'a' } });
    await waitFor(() => expect(result.current.messages.map((m) => m.id)).toEqual(['a1']));
    rerender({ id: 'b' });
    expect(result.current.messages.some((m) => m.id === 'a1')).toBe(false);
    await waitFor(() => expect(result.current.messages.map((m) => m.id)).toEqual(['b1']));
  });

  it('catches up when the chat becomes visible again', async () => {
    renderHook(() => useTherapistClientChat({ therapistClientId: 'a' }));
    await waitFor(() => expect(fetchCount.n).toBe(1));
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    await waitFor(() => expect(fetchCount.n).toBe(2));
  });
});
