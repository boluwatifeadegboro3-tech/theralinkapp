import { supabase } from '@/integrations/supabase/client';

/**
 * Whether this person has been asked what their therapist may see.
 * 'unavailable' covers a database that does not ask yet (20261223090000 not
 * applied) and a failed request: callers must then avoid promising anything
 * about what is or is not shared.
 */
export type SharingChoice =
  | { status: 'unavailable' }
  | { status: 'decided' | 'undecided'; connected: boolean; hasSaved: boolean };

export interface SharingAnswer { checkIns: boolean; practices: boolean; moments: boolean; includeSaved: boolean }

export async function getSharingChoice(): Promise<SharingChoice> {
  try {
    const { data, error } = await supabase.rpc('get_my_sharing_choice' as never);
    const d = data as { decided?: unknown; connected?: unknown; has_saved?: unknown } | null;
    if (error || !d || typeof d.decided !== 'boolean') return { status: 'unavailable' };
    return { status: d.decided ? 'decided' : 'undecided', connected: d.connected === true, hasSaved: d.has_saved === true };
  } catch {
    return { status: 'unavailable' };
  }
}

/** Saves the answer. True only when the database confirms it. */
export async function saveSharingAnswer(a: SharingAnswer): Promise<boolean> {
  try {
    const { data, error } = await supabase.rpc('choose_sharing' as never, {
      p_check_ins: a.checkIns, p_practices: a.practices, p_moments: a.moments, p_include_saved: a.includeSaved,
    } as never);
    return !error && !!data;
  } catch {
    return false;
  }
}
