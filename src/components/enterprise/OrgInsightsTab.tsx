import { enGB } from 'date-fns/locale';
import { pdfInOwnLanguage, pdfT } from '@/lib/pdfWords';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Copy, Download, Lock, UserPlus } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { supabase } from '@/integrations/supabase/client';
import { format } from '@/lib/dateFormat';
import { toast } from '@/hooks/use-toast';

interface WeekRow {
  week_start: string;
  active_members: number;
  check_ins: number;
  avg_mood: number | null;
  avg_stress: number | null;
  avg_sleep: number | null;
  tools_completed: number;
}

interface TeamRow {
  department_id: string;
  name: string;
  members: number;
  active: number | null;
}

interface InsightsAnalytics {
  totalMembers: number;
  averageMoodScore: number;
  averageStressScore: number;
  engagementRate: number;
  checkInsThisWeek: number;
  modulesCompletedThisWeek: number;
}

/** Fewer people than this and group numbers could point to one person. */
export const MIN_GROUP = 5;
const PERIODS = [4, 8, 12] as const;

const Label = ({ id, children }: { id?: string; children: React.ReactNode }) => (
  <h3 id={id} className="mb-2 mt-7 px-1 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{children}</h3>
);

function Tile({ value, label, sub }: { value: string; label: string; sub?: string }) {
  return (
    <li className="rounded-[20px] border border-border/70 bg-card p-4">
      <p className="text-[12.5px] text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-[26px] leading-none text-foreground tabular-nums">{value}</p>
      {sub && <p className="mt-1.5 text-[12px] text-muted-foreground">{sub}</p>}
    </li>
  );
}

/**
 * Organisation Insights: how many people use Theralink each week, by team,
 * and no wellbeing scores. Totals only, never a person.
 */
export function OrgInsightsTab({ organizationId, organizationName, isAdmin, analytics, memberCount, seatCount, freeSeats = 0, onInvite }: {
  organizationId: string;
  organizationName: string;
  isAdmin: boolean;
  analytics: InsightsAnalytics | null;
  memberCount: number;
  /** Seats on the licence; "active of N" uses this when known. */
  seatCount?: number;
  freeSeats?: number;
  onInvite?: () => void;
}) {
  const { t } = useTranslation('enterprise');
  const [weeks, setWeeks] = useState<(typeof PERIODS)[number]>(8);
  const [rows, setRows] = useState<WeekRow[] | null>(null);
  const [error, setError] = useState(false);
  const [teams, setTeams] = useState<TeamRow[]>([]);

  useEffect(() => {
    if (!isAdmin) return;
    let live = true;
    (supabase as any).rpc('org_wellbeing_trend', { p_org_id: organizationId, p_weeks: weeks }).then(({ data, error: e }: any) => {
      if (!live) return;
      setError(!!e);
      setRows(((data as WeekRow[]) ?? []).slice().sort((a, b) => a.week_start.localeCompare(b.week_start)));
    });
    return () => { live = false; };
  }, [organizationId, isAdmin, weeks]);

  useEffect(() => {
    if (!isAdmin) return;
    let live = true;
    (supabase as any).rpc('org_team_activity', { p_org_id: organizationId, p_days: 7 }).then(({ data, error: e }: any) => {
      if (live && !e) setTeams((data as TeamRow[]) ?? []);
    });
    return () => { live = false; };
  }, [organizationId, isAdmin]);

  if (!isAdmin) {
    return (
      <p className="flex items-center gap-2 rounded-2xl border border-border/70 bg-card p-5 text-sm text-muted-foreground">
        <Lock className="h-4 w-4" aria-hidden="true" /> {t('orgInsights.adminOnly', 'Only organisation admins can see insights.')}
      </p>
    );
  }
  if (!rows) return <div className="flex justify-center py-12"><BrandLoader /></div>;

  const total = seatCount && seatCount > 0 ? seatCount : memberCount;
  const thisWeek = rows[rows.length - 1];
  const activeNow = thisWeek?.active_members ?? 0;
  const activePct = total ? Math.round((activeNow / total) * 100) : 0;
  const maxActive = Math.max(1, ...rows.map((r) => r.active_members));
  const full = rows.slice(0, -1);
  const trend = full.length >= 2 ? { from: full[0].active_members, to: full[full.length - 1].active_members, n: full.length } : null;
  const pct = (n: number) => `${Math.round(n)}%`;
  const reminder = t('orgInsights.reminderText', 'A reminder that Theralink is free for you through {{org}}. It has short practices for stress, sleep and hard days, and nothing you write is ever shared with us.', { org: organizationName });

  const copyReminder = async () => {
    try {
      await navigator.clipboard.writeText(reminder);
      toast({ title: t('orgInsights.copied', 'Message copied') });
    } catch {
      toast({ title: t('orgInsights.copyFailed', "Couldn't copy. Please try again."), variant: 'destructive' });
    }
  };

  const trendText = trend
    ? trend.to > trend.from
      ? t('orgInsights.trendUp', 'Up from {{from}} to {{to}} over {{n}} weeks', trend)
      : trend.to < trend.from
        ? t('orgInsights.trendDown', 'Down from {{from}} to {{to}} over {{n}} weeks', trend)
        : t('orgInsights.trendSame', 'Steady at {{to}} over {{n}} weeks', trend)
    : null;

  const downloadReport = async () => {
    const words = pdfT(t);
    const printedDates = pdfInOwnLanguage() ? undefined : { locale: enGB };
    const { default: jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    let y = 20;
    const line = (text: string, size = 10, bold = false) => {
      doc.setFontSize(size); doc.setFont('helvetica', bold ? 'bold' : 'normal');
      (doc.splitTextToSize(text, 170) as string[]).forEach((l) => { doc.text(l, 20, y); y += size * 0.5 + 2; });
    };
    line(`${organizationName}: ${words('orgInsights.reportTitle', 'Theralink insights')}`, 16, true);
    line(format(new Date(), 'd MMMM yyyy', printedDates), 10);
    y += 4;
    line(`${words('orgInsights.activeThisWeek', 'Active this week')}: ${activeNow} / ${total} (${activePct}%)`);
    line(`${words('orgInsights.checkInsThisWeek', 'Check-ins this week')}: ${thisWeek?.check_ins ?? 0}`);
    line(`${words('orgInsights.practicesThisWeek', 'Practices finished')}: ${thisWeek?.tools_completed ?? 0}`);
    line(`${words('orgInsights.lessonsThisWeek', 'Lessons finished')}: ${analytics?.modulesCompletedThisWeek ?? 0}`);
    y += 4;
    line(words('orgInsights.weeksTitle', 'People using Theralink each week'), 12, true);
    rows.forEach((r) => line(`${format(new Date(r.week_start), 'd MMM', printedDates)}: ${r.active_members} ${words('orgInsights.active', 'active')}, ${r.check_ins} ${words('orgInsights.checkIns', 'check-ins')}`));
    if (teams.length) {
      y += 4;
      line(words('orgInsights.byTeam', 'By team'), 12, true);
      teams.forEach((tm) => line(`${tm.name}: ${tm.active === null ? words('orgInsights.teamTooSmall', 'Too small to show (under 5 people)') : `${pct((tm.active / Math.max(1, tm.members)) * 100)} ${words('orgInsights.activeShort', 'active')}`}`));
    }
    y += 6;
    line(words('orgInsights.privacy', 'Only totals are shown. No one’s own answers are ever visible.'), 9);
    doc.save(`theralink-insights-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-[22px] text-foreground">{t('orgInsights.title', 'Insights')}</h2>
        <div role="group" aria-label={t('orgInsights.periodLabel', 'Time period')} className="flex rounded-full border border-border/70 bg-card p-1">
          {PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={weeks === p}
              onClick={() => setWeeks(p)}
              className={`min-h-9 rounded-full px-3.5 text-[13px] font-semibold ${weeks === p ? 'bg-forest text-forest-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {t('orgInsights.weeksShort', '{{n}} wks', { n: p })}
            </button>
          ))}
        </div>
      </div>

      <Label>{t('orgInsights.thisWeekLabel', 'This week')}</Label>
      <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <Tile value={String(activeNow)} label={t('orgInsights.activeThisWeek', 'Active this week')} sub={t('orgInsights.ofTotal', 'of {{total}} · {{pct}}%', { total, pct: activePct })} />
        <Tile value={String(thisWeek?.check_ins ?? 0)} label={t('orgInsights.checkInsThisWeek', 'Check-ins this week')} />
        <Tile value={String(thisWeek?.tools_completed ?? 0)} label={t('orgInsights.practicesThisWeek', 'Practices finished')} />
        <Tile value={String(analytics?.modulesCompletedThisWeek ?? 0)} label={t('orgInsights.lessonsThisWeek', 'Lessons finished')} />
      </ul>

      <Label id="org-weeks">{t('orgInsights.weeksTitle', 'People using Theralink each week')}</Label>
      <section aria-labelledby="org-weeks" className="rounded-[20px] border border-border/70 bg-card p-5">
        {error ? (
          <p className="text-sm text-muted-foreground">{t('orgInsights.loadError', "Weekly numbers couldn't load. Please try again.")}</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('orgInsights.noWeeks', 'Numbers appear here after the first week.')}</p>
        ) : (
          <>
            <ol className="flex h-36 items-end gap-1.5" aria-label={t('orgInsights.weeksTitle', 'People using Theralink each week')}>
              {rows.map((r, i) => {
                const current = i === rows.length - 1;
                const when = format(new Date(r.week_start), 'd MMM');
                return (
                  <li key={r.week_start} className="flex h-full flex-1 flex-col items-center justify-end">
                    <span className="mb-1 text-[11px] font-semibold tabular-nums text-foreground" aria-hidden="true">{r.active_members}</span>
                    <span
                      className={`block w-full rounded-t-md ${current ? 'bg-forest/40' : 'bg-forest'}`}
                      style={{ height: `${Math.max(3, (r.active_members / maxActive) * 80)}%` }}
                      aria-hidden="true"
                    />
                    <span className="sr-only">
                      {current ? t('orgInsights.thisWeekSoFar', 'This week, so far') : when}: {r.active_members} {t('orgInsights.active', 'active')}
                    </span>
                  </li>
                );
              })}
            </ol>
            <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground" aria-hidden="true">
              <span>{format(new Date(rows[0].week_start), 'd MMM')}</span>
              <span>{t('orgInsights.thisWeekSoFar', 'This week, so far')}</span>
            </div>
            {trendText && <p className="mt-3 border-t border-border/60 pt-3 text-[13.5px] text-foreground">{trendText}</p>}
          </>
        )}
      </section>

      {teams.length > 0 && (
        <>
          <Label id="org-teams">{t('orgInsights.byTeam', 'By team')}</Label>
          <section aria-labelledby="org-teams" className="rounded-[20px] border border-border/70 bg-card px-5 py-2">
            <ul className="divide-y divide-border/60">
              {teams.map((tm) => {
                const share = tm.active === null ? null : Math.round((tm.active / Math.max(1, tm.members)) * 100);
                return (
                  <li key={tm.department_id} className="py-3">
                    <p className="flex items-baseline justify-between gap-3 text-[14px]">
                      <span className="font-medium text-foreground">{tm.name}</span>
                      {share === null
                        ? <span className="text-[12.5px] text-muted-foreground">{t('orgInsights.teamTooSmall', 'Too small to show (under 5 people)')}</span>
                        : <span className="tabular-nums text-foreground">{t('orgInsights.teamActive', '{{pct}}% active', { pct: share })}</span>}
                    </p>
                    {share !== null && (
                      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                        <span className="block h-full rounded-full bg-forest" style={{ width: `${share}%` }} />
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
          <p className="mt-2 px-1 text-[12px] text-muted-foreground">{t('orgInsights.teamNote', 'Active means a check-in or a finished practice in the last 7 days. Teams under 5 people stay hidden.')}</p>
        </>
      )}

      <Label id="org-actions">{t('orgInsights.actionsLabel', 'What you can do')}</Label>
      <ul aria-labelledby="org-actions" className="divide-y divide-border/60 rounded-[20px] border border-border/70 bg-card px-5">
        {freeSeats > 0 && onInvite && (
          <li className="flex items-center justify-between gap-3 py-3.5">
            <span className="text-[14px] text-foreground">{t('orgInsights.seatsUnused', '{{n}} seats not used', { n: freeSeats })}</span>
            <button type="button" onClick={onInvite} className="flex min-h-10 items-center gap-1.5 rounded-full bg-forest px-4 text-[13.5px] font-semibold text-forest-foreground hover:bg-forest/90">
              <UserPlus className="h-4 w-4" aria-hidden="true" /> {t('orgInsights.invite', 'Invite')}
            </button>
          </li>
        )}
        <li className="flex items-center justify-between gap-3 py-3.5">
          <span className="text-[14px] text-foreground">{t('orgInsights.remind', "Remind people it's there")}</span>
          <button type="button" onClick={() => void copyReminder()} aria-label={t('orgInsights.copyReminder', 'Copy a reminder message')} className="flex min-h-10 items-center gap-1.5 rounded-full border border-border px-4 text-[13.5px] font-semibold text-foreground hover:bg-muted/40">
            <Copy className="h-4 w-4" aria-hidden="true" /> {t('orgInsights.copy', 'Copy')}
          </button>
        </li>
      </ul>

      <button type="button" onClick={() => void downloadReport()} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-card text-[15px] font-semibold text-foreground hover:bg-muted/40">
        <Download className="h-4 w-4" aria-hidden="true" /> {t('orgInsights.download', 'Download report (PDF)')}
      </button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-[12.5px] text-muted-foreground">
        <Lock className="h-3.5 w-3.5" aria-hidden="true" /> {t('orgInsights.privacy', 'Only totals are shown. No one’s own answers are ever visible.')}
      </p>
    </div>
  );
}
