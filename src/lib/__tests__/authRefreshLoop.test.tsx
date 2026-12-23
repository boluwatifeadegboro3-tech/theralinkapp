import { describe, expect, it, vi } from 'vitest';
import { act, render } from '@testing-library/react';
import { useEffect } from 'react';

const { reads, supabase } = vi.hoisted(() => {
  const reads: string[] = [];
  const session = { user: { id: 'u1' } };
  const from = (table: string) => {
    reads.push(table);
    // A new object each time, as a real request returns.
    const result = () => Promise.resolve({ data: table === 'user_roles' ? [{ role: 'user' }] : { id: 'u1', language: null }, error: null });
    const b: Record<string, unknown> = { maybeSingle: result, then: (r: (v: unknown) => unknown) => result().then(r) };
    for (const k of ['select', 'eq', 'upsert', 'update']) b[k] = () => b;
    return b;
  };
  const channel: Record<string, unknown> = {};
  channel.on = () => channel;
  channel.subscribe = () => channel;
  return {
    reads,
    supabase: {
      from, channel: () => channel, removeChannel: () => undefined, rpc: () => Promise.resolve({ data: null, error: null }),
      functions: { invoke: () => Promise.resolve({ data: null, error: null }) },
      auth: {
        getSession: () => Promise.resolve({ data: { session }, error: null }),
        getUser: () => Promise.resolve({ data: { user: session.user }, error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => undefined } } }),
        mfa: { getAuthenticatorAssuranceLevel: () => Promise.resolve({ data: null }), listFactors: () => Promise.resolve({ data: null }) },
      },
    },
  };
});
vi.mock('@/integrations/supabase/client', () => ({ supabase }));
vi.mock('@/lib/invitation', () => ({ consumePendingInvite: () => Promise.resolve(null) }));

import { AuthProvider, useAuth } from '@/lib/auth';

function RefreshesOnOpen() {
  const { user, refreshProfile } = useAuth();
  useEffect(() => { if (user) void refreshProfile(); }, [user, refreshProfile]);
  return null;
}

describe('refreshProfile', () => {
  // The check-in screen did exactly this and asked for the profile about nine
  // times a second for as long as it stayed open.
  it('does not reload forever when a screen lists it as an effect dependency', async () => {
    render(<AuthProvider><RefreshesOnOpen /></AuthProvider>);
    await act(async () => { await new Promise((r) => setTimeout(r, 400)); });
    const profiles = reads.filter((x) => x === 'profiles').length;
    expect(profiles).toBeGreaterThan(0);
    expect(profiles).toBeLessThanOrEqual(3);
  });
});
