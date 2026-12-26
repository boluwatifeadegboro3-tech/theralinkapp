import { useTranslation } from 'react-i18next';
import { format } from '@/lib/dateFormat';
import type { OrgWeek } from '@/hooks/useOrgWeeks';

/** How many people used Theralink each week, one bar a week. */
export function OrgWeeksChart({ rows, numbers = false }: { rows: OrgWeek[]; numbers?: boolean }) {
  const { t } = useTranslation('enterprise');
  const most = Math.max(1, ...rows.map((r) => r.active_members));
  const day = (r: OrgWeek) => format(new Date(r.week_start), 'd MMM');
  return (
    <div className="rounded-[22px] border border-card-border bg-card px-6 pb-5 pt-6">
      <ol className="flex h-40 items-end gap-2" aria-label={t('orgInsights.weeksTitle', 'People using Theralink each week')}>
        {rows.map((r, i) => {
          const now = i === rows.length - 1;
          return (
            <li key={r.week_start} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
              {numbers && <span className="mb-1 text-[12px] tabular-nums text-muted-foreground" aria-hidden="true">{r.active_members}</span>}
              <span className={`block w-full rounded-t-md ${now ? 'bg-forest' : 'bg-forest/30 dark:bg-forest/50'}`} style={{ height: `${Math.max(2, (r.active_members / most) * 85)}%` }} aria-hidden="true" />
              <span className="sr-only">{now ? t('orgInsights.thisWeekSoFar', 'This week, so far') : day(r)}: {r.active_members}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 flex justify-between text-[13px] text-muted-foreground" aria-hidden="true">
        <span>{rows[0] && day(rows[0])}</span>
        <span>{t('orgInsights.thisWeekSoFar', 'This week, so far')}</span>
      </p>
    </div>
  );
}

/** "Up from 9 to 21 over 7 weeks", from full weeks only. */
export function useWeeksTrend(rows: OrgWeek[] | null): string | null {
  const { t } = useTranslation('enterprise');
  const full = (rows ?? []).slice(0, -1);
  if (full.length < 2) return null;
  const v = { from: full[0].active_members, to: full[full.length - 1].active_members, n: full.length };
  if (!v.from && !v.to) return null;
  return v.to > v.from ? t('orgInsights.trendUp', 'Up from {{from}} to {{to}} over {{n}} weeks', v)
    : v.to < v.from ? t('orgInsights.trendDown', 'Down from {{from}} to {{to}} over {{n}} weeks', v)
      : t('orgInsights.trendSame', 'Steady at {{to}} over {{n}} weeks', v);
}
