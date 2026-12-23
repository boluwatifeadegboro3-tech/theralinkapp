import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  details: { data: null as unknown, error: null as { code: string } | null },
  settings: { data: null as unknown, error: null as { code: string } | null },
  rpcError: null as { code: string } | null,
  rpc: vi.fn(),
  update: vi.fn(),
}));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (name: string, args: unknown) => { db.rpc(name, args); return Promise.resolve({ error: db.rpcError }); },
    from: (table: string) => table === 'therapist_client_private_details'
      ? { select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve(db.details) }) }) }
      : {
          select: () => ({ eq: () => ({ single: () => Promise.resolve(db.settings) }) }),
          update: (value: unknown) => { db.update(value); return { eq: () => Promise.resolve({ error: null }) }; },
        },
  },
}));

import { loadClientPrivateDetails, saveClientPrivateDetails, withPrivateDetails } from '@/lib/clientPrivateDetails';

beforeEach(() => {
  db.details = { data: null, error: null };
  db.settings = { data: { settings: { sharing_agreement_id: 'keep', observations: 'old' } }, error: null };
  db.rpcError = null;
  db.rpc.mockClear();
  db.update.mockClear();
});

describe('client private details', () => {
  it('saves only the changed part, away from the row the client can read', async () => {
    expect((await saveClientPrivateDetails('tc', { custom_label: 'Sam' })).error).toBeNull();
    expect(db.rpc).toHaveBeenCalledWith('save_therapist_client_private_details', { p_therapist_client_id: 'tc', p_changes: { custom_label: 'Sam' } });
    expect(db.update).not.toHaveBeenCalled();
  });

  it('never falls back to the readable row when the save is refused', async () => {
    db.rpcError = { code: '42501' };
    expect((await saveClientPrivateDetails('tc', { observations: 'x' })).error).toEqual({ code: '42501' });
    expect(db.update).not.toHaveBeenCalled();
  });

  it('keeps working, losing nothing, before the database has the new table', async () => {
    db.details = { data: null, error: { code: 'PGRST205' } };
    db.rpcError = { code: 'PGRST202' };
    expect((await loadClientPrivateDetails('tc')).details.observations).toBe('old');
    await saveClientPrivateDetails('tc', { custom_label: 'Sam' });
    expect(db.update).toHaveBeenCalledWith({ settings: { sharing_agreement_id: 'keep', observations: 'old', custom_label: 'Sam' } });
  });

  it('reports a failed read instead of showing no notes', async () => {
    db.details = { data: null, error: { code: '500' } };
    expect((await loadClientPrivateDetails('tc')).error).toEqual({ code: '500' });
  });

  it('lays private details over the shared settings', () => {
    expect(withPrivateDetails({ invited_by_client: true }, { custom_label: 'Sam' })).toEqual({ invited_by_client: true, custom_label: 'Sam' });
  });
});
