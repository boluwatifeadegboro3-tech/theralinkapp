import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export interface EngagementSummary {
  window_days: number;
  new_people: number;
  active_7_days: number;
  active_in_window: number;
  return_week_2: { cohort: number; returned: number };
  return_month_1: { cohort: number; returned: number };
  check_ins: number;
  moments: number;
  journal_entries: number;
  steps_completed: number;
  steps_helped: number;
  steps_did_not_help: number;
  thera_conversations_3_plus: number;
  homework_set: number;
  homework_completed: number;
}

/** "12 of 40 (30%)", or a plain dash when there's no one to measure yet. */
export function rateLabel(r?: { cohort?: number; returned?: number } | null): string {
  const cohort = r?.cohort ?? 0;
  const returned = r?.returned ?? 0;
  if (!cohort) return 'Not enough people yet';
  return `${returned} of ${cohort} (${Math.round((returned / cohort) * 100)}%)`;
}

/**
 * Are people coming back, and what do they finish? Counts and rates only,
 * worked out on the server from records the app already keeps.
 */
export function EngagementSummaryCard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-engagement-summary', 30],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('admin_engagement_summary' as never, { p_days: 30 } as never);
      if (error) throw error;
      return data as unknown as EngagementSummary;
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Are people coming back?</CardTitle>
        <CardDescription>Last 30 days, people using Theralink for themselves (therapists and admins left out). Counts only.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : error || !data ? (
          <p className="text-sm text-muted-foreground">Couldn't load the summary. If this is new, its database migration may not be applied yet.</p>
        ) : (
          <EngagementSummaryTable data={data} />
        )}
      </CardContent>
    </Card>
  );
}

export function EngagementSummaryTable({ data }: { data: EngagementSummary }) {
  const helpedTotal = (data.steps_helped ?? 0) + (data.steps_did_not_help ?? 0);
  const rows: [string, string][] = [
    ['Active in the last 7 days', String(data.active_7_days ?? 0)],
    ['Active in the last 30 days', String(data.active_in_window ?? 0)],
    ['New people', String(data.new_people ?? 0)],
    ['Came back in their second week', rateLabel(data.return_week_2)],
    ['Still using it a month in', rateLabel(data.return_month_1)],
    ['Check-ins', String(data.check_ins ?? 0)],
    ['Moments', String(data.moments ?? 0)],
    ['Journal entries', String(data.journal_entries ?? 0)],
    ['Steps completed', String(data.steps_completed ?? 0)],
    ['Steps that helped', helpedTotal ? `${data.steps_helped} of ${helpedTotal} answered` : 'No answers yet'],
    ['Thera conversations of 3+ messages', String(data.thera_conversations_3_plus ?? 0)],
    ['Homework set by therapists', String(data.homework_set ?? 0)],
    ['Homework completed', String(data.homework_completed ?? 0)],
  ];
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">Engagement over the last {data.window_days} days</caption>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label} className="border-t border-border first:border-t-0">
            <th scope="row" className="py-2 pr-4 text-left font-normal text-muted-foreground">{label}</th>
            <td className="py-2 text-right font-medium tabular-nums text-foreground">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
