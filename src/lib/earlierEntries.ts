import { supabase } from '@/integrations/supabase/client';

/**
 * True when the person has check-ins or saved practices from before they
 * connected that their therapist can't see yet. New users have none, so they
 * are never offered "share my earlier entries".
 */
export async function hasEarlierUnsharedEntries(userId: string, connectedAt: string | null): Promise<boolean> {
  if (!connectedAt) return false;
  const count = async (table: 'check_ins' | 'user_tool_entries') => {
    const { count: n, error } = await supabase
      .from(table)
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .lt('created_at', connectedAt)
      .eq('is_shared_with_therapist', false);
    if (error) throw error;
    return n ?? 0;
  };
  const [checkIns, practices] = await Promise.all([count('check_ins'), count('user_tool_entries')]);
  return checkIns + practices > 0;
}
