import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';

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
  const [error, setError] = useState(false);

  useEffect(() => {
    (supabase.rpc as any)('admin_intake_pipeline_stats').then(({ data, error }: any) => {
      if (error) setError(true);
      else setStats(data as PipelineStats);
    });
  }, []);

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
    <Card className="mb-8">
    <CardContent className="p-5">
      <h2 className="text-base font-semibold text-foreground">{t('intakePipelineCard.title')}</h2>
      <p className="text-sm text-muted-foreground mb-4">{t('intakePipelineCard.subtitle')}</p>
      {error ? (
        <p className="text-sm text-muted-foreground">{t('intakePipelineCard.loadError')}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(stats ? items : [0, 1, 2]).map((item, i) =>
            typeof item === 'number' ? (
              <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
            ) : (
              <div key={item.label} className="rounded-lg bg-muted/50 p-4">
                <div className="text-2xl font-bold text-foreground">{item.value}</div>
                <div className="text-sm font-medium text-foreground">{item.label}</div>
                <div className="text-xs text-muted-foreground mt-1">{item.note}</div>
              </div>
            ),
          )}
        </div>
      )}
    </CardContent>
    </Card>
  );
}
