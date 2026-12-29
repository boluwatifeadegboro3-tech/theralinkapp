import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';

const h = vi.hoisted(() => ({ rows: [] as unknown[], invoke: vi.fn() }));
vi.mock('@/lib/auth', () => { const user = { id: 'u1' }; return { useAuth: () => ({ user }) }; });
vi.mock('@/lib/invokeFn', () => ({ invokeFn: h.invoke }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({ eq: () => ({
        eq: async () => ({ data: h.rows, error: null }),
        maybeSingle: async () => ({ data: table === 'profiles' ? { life_experiences: ['burnt_out'], custom_focus_areas: [] } : null, error: null }),
      }) }),
    }),
  },
}));

const step = { id: 's1', slot: 'right_now', title: 'Ten minutes outside', body: '', status: 'pending', route: null, language: 'en', concern: 'another area' };

/** A fresh copy each time, because the hook remembers today's steps between visits. */
async function openHome() {
  vi.resetModules();
  const { useFocusActionPlan } = await import('../useFocusActionPlan');
  return renderHook(() => useFocusActionPlan());
}

describe('when today\'s steps cannot be made', () => {
  beforeEach(() => { localStorage.clear(); h.rows = []; h.invoke.mockReset(); vi.spyOn(console, 'warn').mockImplementation(() => {}); });

  it('says so, and a second try can still bring them', async () => {
    h.invoke.mockResolvedValueOnce({ data: null, error: new Error('offline') });
    const { result } = await openHome();
    await waitFor(() => expect(result.current.failed).toBe(true));
    expect(result.current.data).toEqual([]);

    h.invoke.mockResolvedValueOnce({ data: { recommendations: [step] }, error: null });
    await act(async () => { await result.current.reload(); });
    expect(result.current.data).toHaveLength(1);
    expect(result.current.failed).toBeFalsy();
  });

  it('keeps the steps already saved for today', async () => {
    h.rows = [step];
    h.invoke.mockResolvedValue({ data: {}, error: null });
    const { result } = await openHome();
    await waitFor(() => expect(result.current.failed).toBe(true));
    expect(result.current.data).toHaveLength(1);
  });
});
