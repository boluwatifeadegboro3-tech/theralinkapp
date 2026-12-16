import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

const result = vi.hoisted(() => ({ value: { count: 0 as number | null, error: null as unknown } }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: () => ({ select: () => ({ eq: async () => result.value }) }) },
}));

import { useHasCheckedIn } from '../useHasCheckedIn';

describe('useHasCheckedIn', () => {
  it('is false for someone who has never checked in', async () => {
    result.value = { count: 0, error: null };
    const { result: r } = renderHook(() => useHasCheckedIn('u1'));
    await waitFor(() => expect(r.current).toBe(false));
  });

  it('is true once there is a check-in', async () => {
    result.value = { count: 3, error: null };
    const { result: r } = renderHook(() => useHasCheckedIn('u1'));
    await waitFor(() => expect(r.current).toBe(true));
  });

  it('stays unknown when the read fails, so no new-person prompt appears', async () => {
    result.value = { count: null, error: { message: 'offline' } };
    const { result: r } = renderHook(() => useHasCheckedIn('u1'));
    await new Promise((res) => setTimeout(res, 20));
    expect(r.current).toBeNull();
  });
});
