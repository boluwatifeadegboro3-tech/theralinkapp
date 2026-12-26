import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { AdminList, AdminRow, adminLabel } from './AdminList';

interface PipelineStats {
  invited_total: number;
  invited_pending: number;
  invited_accepted: number;
  intake_started: number;
  intake_submitted: number;
  requests_pending: number;
  requests_accepted: number;
  requests_oldest_pending: string | null;
}

/** Admin-only overview of the client journey: invited → intake → request. Counts only. */
export function IntakePipelineCard() {
  const { t } = useTranslation('admin');
  const [stats, setStats] = useState<PipelineStats | null>(null);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    let live = true;
    (supabase.rpc as any)('admin_intake_pipeline_stats').then(({ data, error }: any) => {
      if (!live) return;
      if (error) setFailed(true);
      else setStats(data as PipelineStats);
    }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [attempt, setFailed]);

  const oldestDays = stats?.requests_oldest_pending
    // eslint-disable-next-line react-hooks/purity -- display-only "days ago" calc; correctly varies with wall-clock time across renders, never used as a memoization/dependency key
    ? Math.floor((Date.now() - new Date(stats.requests_oldest_pending).getTime()) / 86_400_000)
    : null;

  const items = stats
    ? [
        {
          label: t('intakePipelineCard.clientsInvited'),
          value: stats.invited_total,
          note: t('intakePipelineCard.clientsInvitedNote', { pending: stats.invited_pending, accepted: stats.invited_accepted }),
        },
        {
          label: t('intakePipelineCard.intakeStarted'),
          value: stats.intake_started,
          note: t('intakePipelineCard.intakeStartedNote', { count: stats.intake_submitted }),
        },
        {
          label: t('intakePipelineCard.requestsPending'),
          value: stats.requests_pending,
          note: oldestDays !== null
            ? t('intakePipelineCard.oldestWaiting', { count: oldestDays })
            : t('intakePipelineCard.acceptedSoFar', { count: stats.requests_accepted }),
        },
      ]
    : [];

  return (
    <section>
      <h2 className={adminLabel}>{t('intakePipelineCard.title')}</h2>
      {failed ? <LoadFailed onRetry={retry} /> : !stats ? <Skeleton className="h-48 w-full rounded-[22px]" /> : (
        <AdminList>
          {items.map((item) => <AdminRow key={item.label} title={item.label} sub={item.note} value={item.value} />)}
        </AdminList>
      )}
    </section>
  );
}
