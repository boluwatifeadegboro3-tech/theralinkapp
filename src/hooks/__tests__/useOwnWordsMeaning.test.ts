import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@/test/test-utils';

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));

import { useOwnWordsMeaning } from '@/hooks/useOwnWordsMeaning';

const OPTIONS = ['My body', 'My thoughts', 'Other people'];

describe('useOwnWordsMeaning', () => {
  beforeEach(() => { invoke.mockReset(); sessionStorage.clear(); });

  it('matches written-in words to options by meaning, ignoring unknown keys', async () => {
    invoke.mockResolvedValue({ data: { results: [{ key: 'o:0' }, { key: 'o:9' }, { key: 'nope' }] }, error: null });
    const { result } = renderHook(() => useOwnWordsMeaning('panicky', 'my chest goes tight', OPTIONS, true));
    await waitFor(() => expect(result.current).toEqual([0]), { timeout: 3000 });
    expect(invoke).toHaveBeenCalledWith('smart-search', expect.objectContaining({ body: expect.objectContaining({ mode: 'options' }) }));
    expect(sessionStorage.getItem('theralink:own-words-meaning')).not.toContain('chest');
  });

  it('does nothing when disabled, for crisis words, or when the match fails', async () => {
    invoke.mockResolvedValue({ data: null, error: new Error('offline') });
    const off = renderHook(() => useOwnWordsMeaning('panicky', 'my chest goes tight', OPTIONS, false));
    const crisis = renderHook(() => useOwnWordsMeaning('panicky', 'I want to kill myself', OPTIONS, true));
    const failed = renderHook(() => useOwnWordsMeaning('panicky', 'hard to explain', OPTIONS, true));
    await new Promise((r) => setTimeout(r, 1500));
    expect(off.result.current).toEqual([]);
    expect(crisis.result.current).toEqual([]);
    expect(failed.result.current).toEqual([]);
    expect(invoke).toHaveBeenCalledTimes(1);
  });
});
