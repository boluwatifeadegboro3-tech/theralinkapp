import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { AdminList, AdminRow, adminLabel } from './AdminList';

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

/** "12 / 40 (30%)", or nothing when there's no one to measure yet. */
export function rateLabel(r?: { cohort?: number; returned?: number } | null): string | null {
  const cohort = r?.cohort ?? 0;
  const returned = r?.returned ?? 0;
  if (!cohort) return null;
  return `${returned} / ${cohort} (${Math.round((returned / cohort) * 100)}%)`;
}

/**
 * Are people coming back, and what do they finish? Counts and rates only,
 * worked out on the server from records the app already keeps.
 */
export function EngagementSummaryCard() {
  const { t } = useTranslation('admin');
  const say = useSay();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-engagement-summary', 30],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('admin_engagement_summary' as never, { p_days: 30 } as never);
      if (error) throw error;
      return data as unknown as EngagementSummary;
    },
  });

  return (
    <section>
      <h2 className={adminLabel}>{t('adminConsole.comingBack')}</h2>
      {isLoading ? <Skeleton className="h-48 w-full rounded-[22px]" />
        : error || !data ? <LoadFailed onRetry={() => void refetch()} />
        : <EngagementSummaryTable data={data} />}
      <p className="mt-3 px-1 text-[15px] text-muted-foreground">{say('The last 30 days, without therapists and admins.')}</p>
    </section>
  );
}

export function EngagementSummaryTable({ data }: { data: EngagementSummary }) {
  const { t } = useTranslation('dashboard');
  const say = useSay();
  const helpedTotal = (data.steps_helped ?? 0) + (data.steps_did_not_help ?? 0);
  const none = say('Not enough people yet');
  const count = (n?: number) => (n ?? 0).toLocaleString();
  return (
    <div className="space-y-4">
      <AdminList>
        <AdminRow title={say('Came back in their second week')} value={rateLabel(data.return_week_2) ?? none} />
        <AdminRow title={say('Still here after a month')} value={rateLabel(data.return_month_1) ?? none} />
        <AdminRow title={say('Steps that helped')} value={rateLabel({ cohort: helpedTotal, returned: data.steps_helped }) ?? none} />
      </AdminList>
      <AdminList>
        <AdminRow title={t('dashboard:historyPage.filters.checkins')} value={count(data.check_ins)} />
        <AdminRow title={t('dashboard:historyPage.filters.moments')} value={count(data.moments)} />
        <AdminRow title={say('Journal entries')} value={count(data.journal_entries)} />
        <AdminRow title={say('Steps completed')} value={count(data.steps_completed)} />
        <AdminRow title={say('Longer chats with Thera')} value={count(data.thera_conversations_3_plus)} />
        <AdminRow title={say('Homework finished')} value={`${count(data.homework_completed)} / ${count(data.homework_set)}`} />
      </AdminList>
    </div>
  );
}
