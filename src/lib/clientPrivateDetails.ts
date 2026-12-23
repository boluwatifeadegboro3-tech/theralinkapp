import { supabase } from '@/integrations/supabase/client';

/**
 * What a therapist keeps about a client for themselves: private notes, goals,
 * milestones and the name they gave the client. It lives in
 * `therapist_client_private_details`, which only the therapist can read.
 *
 * Never put any of it in `therapist_clients.settings`: the client's own account
 * can read that row. The old place is used only while the database does not
 * have the new table yet.
 */
export interface ClientPrivateDetails {
  goals?: unknown;
  milestones?: unknown;
  observations?: unknown;
  custom_label?: string | null;
}

type DbError = { code?: string } | null;
const notInstalledYet = (error: DbError) => !!error?.code && ['PGRST205', 'PGRST202', '42P01', '42883'].includes(error.code);
const asObject = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

/** The private details of every client of the signed-in therapist, by connection id. */
export async function loadAllClientPrivateDetails(): Promise<{ byConnection: Map<string, ClientPrivateDetails>; error: DbError }> {
  const { data, error } = await (supabase as any)
    .from('therapist_client_private_details')
    .select('therapist_client_id, details');
  const byConnection = new Map<string, ClientPrivateDetails>(
    ((data ?? []) as { therapist_client_id: string; details: unknown }[]).map((r) => [r.therapist_client_id, asObject(r.details)]),
  );
  return { byConnection, error: notInstalledYet(error) ? null : error };
}

/** A connection's settings with the therapist's private details laid over them. */
export function withPrivateDetails(settings: unknown, details: ClientPrivateDetails | undefined): Record<string, unknown> {
  return { ...asObject(settings), ...details };
}

async function readOldPlace(connectionId: string) {
  const { data, error } = await supabase.from('therapist_clients').select('settings').eq('id', connectionId).single();
  return { settings: asObject(data?.settings), error: error as DbError };
}

export async function loadClientPrivateDetails(connectionId: string): Promise<{ details: ClientPrivateDetails; error: DbError }> {
  const { data, error } = await (supabase as any)
    .from('therapist_client_private_details')
    .select('details')
    .eq('therapist_client_id', connectionId)
    .maybeSingle();
  if (notInstalledYet(error)) {
    const old = await readOldPlace(connectionId);
    return { details: old.settings, error: old.error };
  }
  return { details: asObject(data?.details), error };
}

/** Saves only the parts given; everything else kept about the client stays as it is. */
export async function saveClientPrivateDetails(connectionId: string, changes: ClientPrivateDetails): Promise<{ error: DbError }> {
  const { error } = await (supabase as any).rpc('save_therapist_client_private_details', {
    p_therapist_client_id: connectionId,
    p_changes: changes,
  });
  if (!notInstalledYet(error)) return { error };
  const old = await readOldPlace(connectionId);
  if (old.error) return { error: old.error };
  const { error: saveError } = await supabase
    .from('therapist_clients')
    .update({ settings: { ...old.settings, ...changes } as never })
    .eq('id', connectionId);
  return { error: saveError };
}
