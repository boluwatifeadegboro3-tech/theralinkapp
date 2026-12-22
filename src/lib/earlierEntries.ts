import { supabase } from '@/integrations/supabase/client';

/**
 * True when the person has older check-ins or saved practices their therapist
 * can't see yet. "Older" means from before they connected and before new
 * entries became visible by default; anything newer that is private was made
 * private on purpose, so it is never offered for sharing in bulk.
 */
export async function hasEarlierUnsharedEntries(userId: string, connectedAt: string | null): Promise<boolean> {
  if (!connectedAt) return false;
  let before = connectedAt;
  const { data: since } = await supabase.rpc('get_sharing_default_since');
  if (typeof since === 'string' && new Date(since).getTime() < new Date(before).getTime()) before = since;
  const count = async (table: 'check_ins' | 'user_tool_entries') => {
    const { count: n, error } = await supabase
      .from(table)
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .lt('created_at', before)
      .eq('is_shared_with_therapist', false);
    if (error) throw error;
    return n ?? 0;
  };
  const [checkIns, practices] = await Promise.all([count('check_ins'), count('user_tool_entries')]);
  return checkIns + practices > 0;
}
