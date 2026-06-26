import { supabase } from '@/integrations/supabase/client';

/**
 * Shared Milestones — quiet observations a therapist sees in their pre-session
 * digest. Each kind fires once per client (UNIQUE on client_id,kind).
 *
 * Inserts are idempotent: ON CONFLICT DO NOTHING via the unique constraint.
 */
export type MilestoneKind =
  | 'first_moment'
  | 'first_reflection'
  | 'streak_5'
  | 'first_share'
  | 'first_thera_ai'
  | 'first_life_context'
  | 'crisis_access';

/**
 * Fire a milestone. Safe to call repeatedly — the unique (client_id, kind)
 * constraint guarantees one row ever. Failures are swallowed: a missed
 * milestone should never block the user's actual action.
 */
export async function fireMilestone(kind: MilestoneKind): Promise<void> {
  try {
    const { data: userRes } = await supabase.auth.getUser();
    const uid = userRes?.user?.id;
    if (!uid) return;
    await (supabase as any)
      .from('client_milestones')
      .insert({ client_id: uid, kind })
      // 23505 = unique_violation — already fired, fine.
      .then((r: any) => r);
  } catch {
    /* silent */
  }
}
