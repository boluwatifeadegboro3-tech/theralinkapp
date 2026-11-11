// Unit tests for the therapist-initiated "Flag a concern" write path's
// pure logic (supabase/functions/_shared/flagConcern.ts, used by the
// flag-client-concern edge function). That file is deliberately written
// with no Deno-only imports so it can be imported here and get real
// Vitest coverage — Deno edge functions otherwise have no test runner
// wired into this repo.
import { describe, it, expect } from 'vitest';
import {
  normalizeConcernNote,
  buildTherapistConcernReason,
  buildTherapistConcernFlagInsert,
  therapistOwnsActiveClient,
  THERAPIST_CONCERN_REASON_PREFIX,
  MAX_NOTE_LENGTH,
  MAX_REASON_LENGTH,
  type OwnershipClient,
} from '../../../supabase/functions/_shared/flagConcern.ts';

describe('normalizeConcernNote', () => {
  it('rejects a bare/empty note — no silent flag with no explanation', () => {
    expect(normalizeConcernNote('')).toBeNull();
    expect(normalizeConcernNote('   ')).toBeNull();
    expect(normalizeConcernNote(undefined)).toBeNull();
    expect(normalizeConcernNote(null)).toBeNull();
    expect(normalizeConcernNote(42 as unknown)).toBeNull();
  });

  it('trims whitespace', () => {
    expect(normalizeConcernNote('  client seemed withdrawn  ')).toBe('client seemed withdrawn');
  });

  it('caps length at MAX_NOTE_LENGTH', () => {
    const long = 'x'.repeat(MAX_NOTE_LENGTH + 500);
    const result = normalizeConcernNote(long);
    expect(result).not.toBeNull();
    expect(result!.length).toBe(MAX_NOTE_LENGTH);
  });
});

describe('buildTherapistConcernReason', () => {
  it('prefixes the note with a fixed, greppable label', () => {
    const reason = buildTherapistConcernReason('Client described hopelessness about finances.');
    expect(reason).toBe(`${THERAPIST_CONCERN_REASON_PREFIX}Client described hopelessness about finances.`);
    expect(reason.startsWith(THERAPIST_CONCERN_REASON_PREFIX)).toBe(true);
  });

  it('never exceeds the 500-char convention shared with the system-generated writers', () => {
    const note = 'y'.repeat(MAX_NOTE_LENGTH);
    const reason = buildTherapistConcernReason(note);
    expect(reason.length).toBeLessThanOrEqual(MAX_REASON_LENGTH);
  });
});

describe('buildTherapistConcernFlagInsert', () => {
  it('produces a row shape using only columns that exist on risk_flags today', () => {
    const insert = buildTherapistConcernFlagInsert('client-123', 'Seemed at risk during session.');
    // Exactly these three keys — no invented `source`/`flag_type` column,
    // consistent with risk_flags' actual Insert type
    // (src/integrations/supabase/types.ts) and with what every renderer of
    // risk_flags rows (e.g. src/components/admin/RiskFlagsTab.tsx) already
    // reads: user_id, reason, resolved, created_at.
    expect(Object.keys(insert).sort()).toEqual(['reason', 'resolved', 'user_id']);
    expect(insert.user_id).toBe('client-123');
    expect(insert.resolved).toBe(false);
    expect(insert.reason).toContain('Seemed at risk during session.');
  });
});

describe('therapistOwnsActiveClient', () => {
  function mockClient(rows: Array<{ id: string }> | null, error: unknown = null): OwnershipClient {
    return {
      from: () => ({
        select: () => ({
          eq: () => ({
            eq: () => ({
              eq: () => Promise.resolve({ data: rows, error }),
            }),
          }),
        }),
      }),
    };
  }

  it('rejects when the therapist has no active relationship with the client (ownership check)', async () => {
    const client = mockClient([]);
    const owns = await therapistOwnsActiveClient(client, 'therapist-1', 'stranger-client');
    expect(owns).toBe(false);
  });

  it('rejects on a query error (fails closed, never open)', async () => {
    const client = mockClient(null, new Error('db unavailable'));
    const owns = await therapistOwnsActiveClient(client, 'therapist-1', 'client-1');
    expect(owns).toBe(false);
  });

  it('rejects when either id is missing', async () => {
    const client = mockClient([{ id: 'tc-1' }]);
    expect(await therapistOwnsActiveClient(client, '', 'client-1')).toBe(false);
    expect(await therapistOwnsActiveClient(client, 'therapist-1', '')).toBe(false);
  });

  it('allows a therapist to flag their own actual, active client', async () => {
    const client = mockClient([{ id: 'tc-1' }]);
    const owns = await therapistOwnsActiveClient(client, 'therapist-1', 'client-1');
    expect(owns).toBe(true);
  });
});
