import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import '@/i18n';
const { write, notify } = vi.hoisted(() => ({ write: vi.fn(), notify: vi.fn() }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'test-owner' } }) }));
vi.mock('@/lib/toolEntry', () => ({ saveToolEntry: write }));
vi.mock('@/hooks/use-toast', () => ({ toast: notify }));
vi.mock('@/lib/memory', () => ({ rememberFromText: vi.fn() }));
import { useMomentWritingSave } from '../useMomentWritingSave';

describe('Moment writing saves', () => {
  beforeEach(() => vi.clearAllMocks());
  it('a returned write error prevents advancement; retry saves the same exact words', async () => {
    write.mockResolvedValueOnce({ error: { message: 'network unavailable' } }).mockResolvedValueOnce({ error: null });
    const { result } = renderHook(() => useMomentWritingSave('anxious_write'));
    let saved = true;
    await act(async () => { saved = await result.current.save({ thought: '  My exam tomorrow  ' }); });
    expect(saved).toBe(false);
    expect(result.current.saving).toBe(false);
    await act(async () => { saved = await result.current.save({ thought: '  My exam tomorrow  ' }); });
    expect(saved).toBe(true);
    expect(write).toHaveBeenLastCalledWith({ userId: 'test-owner', toolType: 'anxious_write', entryData: { thought: 'My exam tomorrow' } });
  });
  it('an empty skipped writing step never creates an entry', async () => {
    const { result } = renderHook(() => useMomentWritingSave('anger_vent'));
    await act(async () => { expect(await result.current.save({ thought: ' ' })).toBe(true); });
    expect(write).not.toHaveBeenCalled();
  });
});