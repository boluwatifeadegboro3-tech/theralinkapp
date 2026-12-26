import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useAdminFunnelAnalytics } from '@/hooks/useAdminFunnelAnalytics';
import { useSay } from '@/i18n/plain';

/** Three steps, how many people reached each, and where most stop. */
export function FunnelAnalyticsDashboard() {
  const { t } = useTranslation('admin');
  const say = useSay();
  const [days, setDays] = useState('30');
  const { steps, failed, retry } = useAdminFunnelAnalytics(Number(days));

  const rows = steps ? [
    { label: say('Opened the front page'), count: steps.visited },
    { label: say('Started signing up'), count: steps.started },
    { label: say('Finished signing up'), count: steps.finished },
  ] : [];
  const most = Math.max(1, ...rows.map((r) => r.count));
  const lost = steps ? [steps.visited - steps.started, steps.started - steps.finished] : [0, 0];
  const line = !steps ? ''
    : steps.visited + steps.started + steps.finished === 0 ? t('funnelAnalyticsDashboard.noVisitors')
    : lost[0] <= 0 && lost[1] <= 0 ? t('funnelAnalyticsDashboard.noDropOffs')
    : lost[0] >= lost[1] ? say('Most people stop on the front page.')
    : say('Most people stop on the sign-up page.');

  return (
    <div className="space-y-6">
      <Select value={days} onValueChange={setDays}>
        <SelectTrigger className="h-12 w-auto min-w-44 rounded-full bg-card px-5 text-[16px]" aria-label={t('funnelAnalyticsDashboard.dateRangeAriaLabel')}><SelectValue /></SelectTrigger>
        <SelectContent>
          {['7', '14', '30', '90'].map((d) => <SelectItem key={d} value={d}>{t(`funnelAnalyticsDashboard.range${d}`)}</SelectItem>)}
        </SelectContent>
      </Select>
      {failed ? <LoadFailed onRetry={retry} /> : !steps ? <Skeleton className="h-64 w-full rounded-[22px]" /> : (
        <div className="rounded-[22px] border border-card-border bg-card px-5 py-6 sm:px-7">
          <p className="text-[18px] font-semibold leading-snug text-foreground">{line}</p>
          <ol className="mt-6 space-y-6">
            {rows.map((r) => (
              <li key={r.label}>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[16px] text-foreground">{r.label}</span>
                  <span className="font-display text-[24px] tabular-nums text-foreground">{r.count.toLocaleString()}</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-sage-pale" aria-hidden="true">
                  <div className="h-full rounded-full bg-forest dark:bg-primary" style={{ width: `${(r.count / most) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
      <p className="px-1 text-[15px] text-muted-foreground">{say('Only email sign-ups are counted here, not Google or Apple.')}</p>
    </div>
  );
}
