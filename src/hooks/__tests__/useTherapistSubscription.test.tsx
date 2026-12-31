import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockSupabaseClient } from '@/test/mocks/supabase';
import { useTherapistSubscription } from '@/hooks/useTherapistSubscription';

vi.mock('@/integrations/supabase/client', () => ({ supabase: mockSupabaseClient }));
vi.mock('@/lib/auth', () => ({
  useAuth: () => ({ user: { id: 'therapist-1', email: 'therapist@example.com' } }),
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const freeStatus = {
  subscribed: false,
  tier: 'free',
  clientLimit: 3,
  effectiveClientLimit: 3,
  lapsed: false,
  stripeStatus: 'inactive',
  currentClientCount: 0,
  subscriptionEnd: null,
};

describe('useTherapistSubscription request sharing', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: Infinity } },
    });
    mockSupabaseClient.auth.getSession.mockResolvedValue({
      data: { session: { access_token: 'fresh-token' } },
      error: null,
    });
    mockSupabaseClient.functions.invoke.mockResolvedValue({ data: freeStatus, error: null });
  });

  afterEach(() => {
    vi.useRealTimers();
    queryClient.clear();
  });

  function wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }

  it('shares one plan request across six mounted consumers and does not poll every minute', async () => {
    const { result } = renderHook(
      () => Array.from({ length: 6 }, () => useTherapistSubscription()),
      { wrapper },
    );

    await waitFor(() => {
      expect(result.current.every((hook) => hook.status?.tier === 'free')).toBe(true);
    });
    expect(mockSupabaseClient.functions.invoke).toHaveBeenCalledTimes(1);
    expect(mockSupabaseClient.functions.invoke).toHaveBeenCalledWith(
      'check-therapist-subscription',
      { headers: { Authorization: 'Bearer fresh-token' } },
    );

    vi.useFakeTimers();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(120_000);
    });

    expect(mockSupabaseClient.functions.invoke).toHaveBeenCalledTimes(1);
  });

  it('deduplicates simultaneous manual refreshes', async () => {
    const { result } = renderHook(() => useTherapistSubscription(), { wrapper });
    await waitFor(() => expect(result.current.status).not.toBeNull());
    expect(mockSupabaseClient.functions.invoke).toHaveBeenCalledTimes(1);

    await act(async () => {
      await Promise.all([result.current.checkSubscription(), result.current.checkSubscription()]);
    });

    expect(mockSupabaseClient.functions.invoke).toHaveBeenCalledTimes(2);
  });

  it('never calls a plan full before it has been read', async () => {
    let answer: (value: unknown) => void = () => {};
    mockSupabaseClient.functions.invoke.mockReturnValue(new Promise((resolve) => { answer = resolve; }));
    const { result } = renderHook(() => useTherapistSubscription(), { wrapper });
    expect(result.current.status).toBeNull();
    expect(result.current.planFull).toBe(false);

    await act(async () => { answer({ data: { ...freeStatus, currentClientCount: 3 }, error: null }); });
    await waitFor(() => expect(result.current.planFull).toBe(true));
  });

  it('has room while there are fewer clients than the plan allows', async () => {
    const { result } = renderHook(() => useTherapistSubscription(), { wrapper });
    await waitFor(() => expect(result.current.status).not.toBeNull());
    expect(result.current.planFull).toBe(false);
  });
});
