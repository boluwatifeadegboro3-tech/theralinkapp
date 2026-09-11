import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface ActionCompletionSummary {
  id: string;
  actionTitle: string;
  focusArea: string | null;
  actionSource: string;
  completedAt: string;
  moodBefore: number | null;
  wellbeingBefore: number | null;
  wellbeingAfter: number | null;
  foundHelpful: boolean | null;
}

export interface HelpfulAction {
  actionTitle: string;
  focusArea: string | null;
  helpfulCount: number;
  totalCount: number;
  helpfulRate: number;
}

export interface ActionPatternNotice {
  id: string;
  title: string;
  body: string;
  basis: string;
}

/** Patterns are only worth surfacing once there's enough signal behind them. */
const MIN_SAMPLE = 3;

/**
 * Reads the action_completions history (Focus Area actions, moments, track
 * modules, tools — everything logged through useActionCompletion) and turns
 * it into "what tends to help this person" — the evidence behind the Your
 * Wellbeing page's "Something worth noticing" and "What's helped" sections.
 * Every observation requires an explicit user signal (found_helpful, or a
 * before/after wellbeing pair) and a minimum sample size, so nothing here is
 * a guess dressed up as a fact.
 */
export function useActionPatterns() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['action-completions', user?.id],
    enabled: !!user,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('action_completions' as any)
        .select(
          'id, action_title, focus_area, action_source, completed_at, mood_before, wellbeing_before, wellbeing_after, found_helpful',
        )
        .eq('user_id', user!.id)
        .order('completed_at', { ascending: false })
        .limit(500);
      if (error) throw error;
      const rows = ((data as any) ?? []) as any[];

      const recent: ActionCompletionSummary[] = rows.slice(0, 20).map((r) => ({
        id: r.id,
        actionTitle: r.action_title,
        focusArea: r.focus_area,
        actionSource: r.action_source,
        completedAt: r.completed_at,
        moodBefore: r.mood_before,
        wellbeingBefore: r.wellbeing_before,
        wellbeingAfter: r.wellbeing_after,
        foundHelpful: r.found_helpful,
      }));

      // What tends to help: group by action title, only counting rows where
      // the user gave an explicit yes/no.
      const byTitle = new Map<string, { title: string; area: string | null; helpful: number; total: number }>();
      for (const r of rows) {
        if (r.found_helpful === null || r.found_helpful === undefined) continue;
        const entry = byTitle.get(r.action_title) ?? { title: r.action_title, area: r.focus_area, helpful: 0, total: 0 };
        entry.total += 1;
        if (r.found_helpful) entry.helpful += 1;
        byTitle.set(r.action_title, entry);
      }
      const helpfulActions: HelpfulAction[] = [...byTitle.values()]
        .filter((e) => e.total >= MIN_SAMPLE)
        .map((e) => ({
          actionTitle: e.title,
          focusArea: e.area,
          helpfulCount: e.helpful,
          totalCount: e.total,
          helpfulRate: e.helpful / e.total,
        }))
        .filter((e) => e.helpfulRate >= 0.6)
        .sort((a, b) => b.helpfulRate - a.helpfulRate || b.totalCount - a.totalCount)
        .slice(0, 5);

      // Wellbeing lift by focus area: only pairs with both a before and an
      // after rating count.
      const byArea = new Map<string, number[]>();
      for (const r of rows) {
        if (r.focus_area && typeof r.wellbeing_before === 'number' && typeof r.wellbeing_after === 'number') {
          const arr = byArea.get(r.focus_area) ?? [];
          arr.push(r.wellbeing_after - r.wellbeing_before);
          byArea.set(r.focus_area, arr);
        }
      }

      const notices: ActionPatternNotice[] = [];
      for (const [area, deltas] of byArea) {
        if (deltas.length < MIN_SAMPLE) continue;
        const avgDelta = deltas.reduce((a, b) => a + b, 0) / deltas.length;
        if (avgDelta >= 0.5) {
          notices.push({
            id: `area-lift-${area}`,
            title: 'What tends to help',
            body: `After actions related to "${area}", you tend to report feeling better afterwards.`,
            basis: `Based on ${deltas.length} completed actions where you shared how you felt after.`,
          });
        }
      }
      if (helpfulActions[0]) {
        const top = helpfulActions[0];
        notices.push({
          id: `top-action-${top.actionTitle}`,
          title: 'Something that works for you',
          body: `You've found "${top.actionTitle}" helpful ${top.helpfulCount} out of ${top.totalCount} times.`,
          basis: 'Based on your own "was this helpful?" answers.',
        });
      }

      return { recent, helpfulActions, notices, total: rows.length };
    },
  });
}
