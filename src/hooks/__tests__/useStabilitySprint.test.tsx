import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import type { ReactNode } from 'react';

const { profile, refresh, insert, update, read } = vi.hoisted(() => ({ profile: { stability_sprint_started_at: null as string | null }, refresh: vi.fn(), insert: vi.fn(), update: vi.fn(), read: vi.fn() }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'owner' }, profile, refreshProfile: refresh }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: (table: string) => table === 'profiles' ? { update: (value: unknown) => ({ eq: () => update(value) }) } : { select: () => ({ eq: () => ({ order: read }) }), insert } } }));
import { useStabilitySprint } from '../useStabilitySprint';
const show = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderHook(() => useStabilitySprint(), { wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> });
};
describe('Stability Sprint state', () => {
  beforeEach(() => { vi.clearAllMocks(); profile.stability_sprint_started_at = null; read.mockResolvedValue({ data: [], error: null }); update.mockResolvedValue({ error: null }); insert.mockResolvedValue({ error: null }); refresh.mockResolvedValue(undefined); });
  it('refreshes the real auth profile after Begin rather than an unused query key', async () => {
    const { result } = show();
    await act(async () => { await result.current.startSprint.mutateAsync(); });
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith({ stability_sprint_started_at: expect.any(String) });
  });
  it('resumes the first unfinished day rather than skipping missing days', async () => {
    profile.stability_sprint_started_at = '2026-11-01T00:00:00Z';
    read.mockResolvedValue({ data: [{ day_number: 1, completed_at: '2026-11-01T00:00:00Z' }, { day_number: 3, completed_at: '2026-11-03T00:00:00Z' }], error: null });
    const { result } = show();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.currentDay).toBe(2);
    expect(result.current.sprintCompleted).toBe(false);
  });
  it('saves the exact client reflection and refreshes progress', async () => {
    const { result } = show();
    await act(async () => { await result.current.completeDay.mutateAsync({ dayNumber: 1, reflectionNotes: 'My deadline is making me tense' }); });
    expect(insert).toHaveBeenCalledWith({ user_id: 'owner', day_number: 1, reflection_notes: 'My deadline is making me tense' });
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});