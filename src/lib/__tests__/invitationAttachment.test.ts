import { beforeEach, describe, expect, it, vi } from 'vitest';
const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));
import { consumePendingInvite, getPendingInvite, storePendingInvite } from '../invitation';
beforeEach(() => { vi.clearAllMocks(); localStorage.clear(); sessionStorage.clear(); });
describe('signup preserves the invitation for explicit review', () => {
  it('a pending validation result keeps the token and never calls acceptance', async () => {
    storePendingInvite('pending-token');
    rpc.mockResolvedValue({ data: { status: 'pending', therapist_user_id: 'therapist' }, error: null });
    expect(await consumePendingInvite()).toEqual({ status: 'pending', therapist_user_id: 'therapist' });
    expect(getPendingInvite()).toBe('pending-token');
    expect(rpc.mock.calls).toEqual([['attach_pending_invite_after_signup', { _token: 'pending-token' }]]);
  });
});