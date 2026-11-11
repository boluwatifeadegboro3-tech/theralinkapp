// Pure helpers for the therapist-initiated "Flag a concern" write path
// (flag-client-concern edge function). Kept dependency-free (no Deno-only
// or Node-only imports) so this single file is importable both from the
// Deno edge function and from a Vitest unit test under src/ — unlike most
// _shared/*.ts helpers, which only run under Deno, this one is deliberately
// written to run in both runtimes so the ownership check and row-shape
// logic get real automated test coverage (Deno has no test runner wired
// into this repo's CI; Vitest does).
//
// This is fully additive to risk_flags and never touches the automated
// crisis-detection path (src/lib/riskDetection.ts, _shared/risk-keywords.ts,
// flag_checkin_risk / flag_client_message_risk RPCs) — it only inserts a
// new, therapist-authored row into the same table those already write to.

// risk_flags has no `source`/`flag_type` column today (see
// src/integrations/supabase/types.ts) — every existing writer (the
// flag_checkin_risk and flag_client_message_risk RPCs) distinguishes
// itself purely through the `reason` text it writes. A therapist-authored
// flag follows the same convention: a fixed, greppable prefix followed by
// the therapist's own note, so admin/therapist UIs that only ever render
// `reason` (e.g. src/components/admin/RiskFlagsTab.tsx) show something
// clinically meaningful with no rendering changes, and a future migration
// that adds a real `source` column can backfill off this prefix.
export const THERAPIST_CONCERN_REASON_PREFIX = 'Therapist-reported concern: ';

// Matches the `left(reason, 500)` cap every existing risk_flags writer
// (flag_checkin_risk, flag_client_message_risk) already applies — the
// column itself is unconstrained `text`, but 500 is the de facto contract.
export const MAX_REASON_LENGTH = 500;

// Generous but bounded free-text length for the therapist's own note,
// before the fixed prefix is added.
export const MAX_NOTE_LENGTH = 1000;

/**
 * Validate + normalize the therapist's free-text note. Returns null when
 * the note is missing/blank (a bare button-press with no explanation is
 * rejected by the caller, never silently flagged).
 */
export function normalizeConcernNote(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, MAX_NOTE_LENGTH);
}

/**
 * Build the `risk_flags.reason` value for a therapist-authored flag from
 * an already-normalized note. Never used on raw/unvalidated input.
 */
export function buildTherapistConcernReason(note: string): string {
  return (THERAPIST_CONCERN_REASON_PREFIX + note).slice(0, MAX_REASON_LENGTH);
}

// The minimal shape of the supabase-js query builder this needs — kept
// this narrow (rather than importing the real SupabaseClient type, which
// drags in Deno-only transitive imports) so a lightweight mock satisfies
// it in tests.
export interface OwnershipQueryResult {
  // supabase-js resolves a chain with no .single()/.maybeSingle() to an
  // array of matching rows (empty array, not null, when none match) — the
  // check below relies on that, not on a bare-truthy `data`.
  data: Array<{ id: string }> | null;
  error: unknown | null;
}
export interface OwnershipClient {
  from(table: string): {
    select(cols: string): {
      eq(col: string, val: string): {
        eq(col: string, val: string): {
          eq(col: string, val: string): Promise<OwnershipQueryResult>;
        };
      };
    };
  };
}

/**
 * The one authorization check this entire write path relies on instead of
 * RLS: does an ACTIVE therapist_clients row link this therapist to this
 * client? Mirrors the same condition get_client_risk_flags_for_therapist
 * and get_client_checkins_for_therapist already enforce (therapist_user_id
 * + client_user_id + status = 'active') so a therapist can only ever flag
 * their own current clients, never an arbitrary user id.
 */
export async function therapistOwnsActiveClient(
  admin: OwnershipClient,
  therapistUserId: string,
  clientUserId: string,
): Promise<boolean> {
  if (!therapistUserId || !clientUserId) return false;
  try {
    const { data, error } = await admin
      .from('therapist_clients')
      .select('id')
      .eq('therapist_user_id', therapistUserId)
      .eq('client_user_id', clientUserId)
      .eq('status', 'active');
    if (error) return false;
    return Array.isArray(data) && data.length > 0;
  } catch {
    return false;
  }
}

// The exact risk_flags Insert shape this path writes — every field here
// exists on risk_flags today (src/integrations/supabase/types.ts); no new
// column is introduced, so no migration is required for this write to work
// and nothing downstream that reads risk_flags needs to change.
export interface TherapistConcernFlagInsert {
  user_id: string;
  reason: string;
  resolved: false;
}

export function buildTherapistConcernFlagInsert(
  clientUserId: string,
  note: string,
): TherapistConcernFlagInsert {
  return {
    user_id: clientUserId,
    reason: buildTherapistConcernReason(note),
    resolved: false,
  };
}
