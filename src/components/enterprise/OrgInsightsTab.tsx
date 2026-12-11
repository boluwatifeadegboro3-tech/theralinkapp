import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, Lock } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { supabase } from '@/integrations/supabase/client';
import { format } from '@/lib/dateFormat';

interface WeekRow {
  week_start: string;
  active_members: number;
  check_ins: number;
  avg_mood: number | null;
  avg_stress: number | null;
  avg_sleep: number | null;
  tools_completed: number;
}

interface InsightsAnalytics {
  totalMembers: number;
  averageMoodScore: number;
  averageStressScore: number;
  wellBeingDistribution: { good: number; moderate: number; low: number };
  engagementRate: number;
  assessmentCompletionRate: number;
  checkInsThisWeek: number;
  modulesCompletedThisWeek: number;
  peopleWithWellbeing?: number;
}

/** Fewer people than this and group numbers could point to one person. */
const MIN_GROUP = 5;

const Label = ({ children }: { children: React.ReactNode }) => (
  <h3 className="mb-2 mt-6 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground first:mt-0">{children}</h3>
);

/**
 * Organisation Insights: weekly use, how Theralink is being used, and
 * wellbeing only once enough people take part. Totals only, never a person.
 */
export function OrgInsightsTab({ organizationId, organizationName, isAdmin, analytics, memberCount }: {
  organizationId: string;
  organizationName: string;
  isAdmin: boolean;
  analytics: InsightsAnalytics | null;
  memberCount: number;
}) {
  const { t } = useTranslation('enterprise');
  const [rows, setRows] = useState<WeekRow[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    (supabase as any).rpc('org_wellbeing_trend', { p_org_id: organizationId, p_weeks: 8 }).then(({ data, error: e }: any) => {
      if (e) setError(true);
      setRows(((data as WeekRow[]) ?? []).slice().sort((a, b) => a.week_start.localeCompare(b.week_start)));
    });
  }, [organizationId, isAdmin]);

  if (!isAdmin) {
    return (
      <p className="flex items-center gap-2 rounded-2xl border border-border/70 bg-card p-5 text-sm text-muted-foreground">
        <Lock className="h-4 w-4" aria-hidden="true" /> {t('orgInsights.adminOnly', 'Only organisation admins can see insights.')}
      </p>
    );
  }
  if (!rows) return <div className="flex justify-center py-12"><BrandLoader /></div>;

  const members = Math.max(memberCount, analytics?.totalMembers ?? 0);
  const thisWeek = rows[rows.length - 1];
  const maxActive = Math.max(1, ...rows.map((r) => r.active_members));
  const pct = (n: number) => `${Math.round(n)}%`;
  const usage = analytics ? [
    { label: t('orgInsights.usage.checkedIn', 'Checked in this week'), value: analytics.engagementRate, text: pct(analytics.engagementRate) },
    { label: t('orgInsights.usage.checkup', 'Did a wellbeing check-up'), value: analytics.assessmentCompletionRate, text: pct(analytics.assessmentCompletionRate) },
    { label: t('orgInsights.usage.lessons', 'Lessons finished this week'), value: members ? Math.min(100, (analytics.modulesCompletedThisWeek / members) * 100) : 0, text: String(analytics.modulesCompletedThisWeek) },
  ] : [];
  const enoughForWellbeing = (analytics?.peopleWithWellbeing ?? 0) >= MIN_GROUP;
  const moodWeeks = rows.filter((r) => r.avg_mood !== null);

  const downloadReport = async () => {
    const { default: jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    let y = 20;
    const line = (text: string, size = 10, bold = false) => {
      doc.setFontSize(size); doc.setFont('helvetica', bold ? 'bold' : 'normal');
      (doc.splitTextToSize(text, 170) as string[]).forEach((l) => { doc.text(l, 20, y); y += size * 0.5 + 2; });
    };
    line(`${organizationName}: ${t('orgInsights.reportTitle', 'Theralink insights')}`, 16, true);
    line(format(new Date(), 'd MMMM yyyy'), 10);
    y += 4;
    line(t('orgInsights.weeksTitle', 'People using Theralink each week'), 12, true);
    rows.forEach((r) => line(`${format(new Date(r.week_start), 'd MMM')}: ${r.active_members} ${t('orgInsights.active', 'active')}, ${r.check_ins} ${t('orgInsights.checkIns', 'check-ins')}`));
    y += 4;
    line(t('orgInsights.usageTitle', "How it's being used"), 12, true);
    usage.forEach((u) => line(`${u.label}: ${u.text}`));
    y += 4;
    line(t('orgInsights.wellbeingTitle', 'Wellbeing and mood'), 12, true);
    if (enoughForWellbeing && analytics) {
      const d = analytics.wellBeingDistribution;
      line(`${t('orgInsights.good', 'Doing well')} ${pct(d.good)} · ${t('orgInsights.moderate', 'Getting by')} ${pct(d.moderate)} · ${t('orgInsights.low', 'Struggling')} ${pct(d.low)}`);
    } else {
      line(t('orgInsights.notEnough', 'Not shown: fewer than 5 people took part, so no one could be singled out.'));
    }
    y += 6;
    line(t('orgInsights.privacy', 'Only totals are shown. No one’s own answers are ever visible.'), 9);
    doc.save(`theralink-insights-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  };

  return (
    <div>
      <Label>{t('orgInsights.weeksLabel', 'Last 8 weeks')}</Label>
      <section aria-labelledby="org-weeks" className="rounded-[20px] border border-border/70 bg-card p-5">
        <h4 id="org-weeks" className="font-sans text-[15px] font-semibold text-foreground">{t('orgInsights.weeksTitle', 'People using Theralink each week')}</h4>
        {error ? (
          <p className="mt-3 text-sm text-muted-foreground">{t('orgInsights.loadError', "Weekly numbers couldn't load. Please try again.")}</p>
        ) : rows.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">{t('orgInsights.noWeeks', 'Numbers appear here after the first week.')}</p>
        ) : (
          <>
            <ol className="mt-4 flex h-28 items-end gap-1.5" aria-label={t('orgInsights.weeksTitle', 'People using Theralink each week')}>
              {rows.map((r, i) => (
                <li key={r.week_start} className="flex h-full flex-1 flex-col justify-end">
                  <span
                    className={`block rounded-t-md ${i === rows.length - 1 ? 'bg-forest/50' : 'bg-forest'}`}
                    style={{ height: `${Math.max(4, (r.active_members / maxActive) * 100)}%` }}
                    title={`${format(new Date(r.week_start), 'd MMM')}: ${r.active_members}`}
                  />
                  <span className="sr-only">{format(new Date(r.week_start), 'd MMM')}: {r.active_members} {t('orgInsights.active', 'active')}</span>
                </li>
              ))}
            </ol>
            <div className="mt-1 flex justify-between text-[11px] text-muted-foreground" aria-hidden="true">
              <span>{format(new Date(rows[0].week_start), 'd MMM')}</span>
              <span>{format(new Date(rows[rows.length - 1].week_start), 'd MMM')}</span>
            </div>
            {thisWeek && (
              <p className="mt-3 flex justify-between border-t border-border/60 pt-3 text-[13px] text-foreground">
                <span>{t('orgInsights.thisWeek', 'This week: {{n}} of {{total}}', { n: thisWeek.active_members, total: members })}</span>
                <span className="text-muted-foreground">{t('orgInsights.checkInsCount', '{{n}} check-ins', { n: thisWeek.check_ins })}</span>
              </p>
            )}
          </>
        )}
      </section>

      {usage.length > 0 && (
        <>
          <Label>{t('orgInsights.usageLabel', "How it's being used")}</Label>
          <ul className="space-y-3.5 rounded-[20px] border border-border/70 bg-card p-5">
            {usage.map((u) => (
              <li key={u.label}>
                <p className="flex justify-between text-[14px]"><span className="font-medium text-foreground">{u.label}</span><span className="tabular-nums text-foreground">{u.text}</span></p>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <span className="block h-full rounded-full bg-forest" style={{ width: `${Math.max(0, Math.min(100, u.value))}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <Label>{t('orgInsights.wellbeingLabel', 'Wellbeing and mood')}</Label>
      {enoughForWellbeing && analytics ? (
        <section className="rounded-[20px] border border-border/70 bg-card p-5">
          <ul className="grid grid-cols-3 gap-2 text-center">
            {[
              { k: 'good', label: t('orgInsights.good', 'Doing well'), v: analytics.wellBeingDistribution.good },
              { k: 'moderate', label: t('orgInsights.moderate', 'Getting by'), v: analytics.wellBeingDistribution.moderate },
              { k: 'low', label: t('orgInsights.low', 'Struggling'), v: analytics.wellBeingDistribution.low },
            ].map((d) => (
              <li key={d.k} className="rounded-2xl bg-muted/40 p-3">
                <p className="font-display text-[24px] text-foreground">{pct(d.v)}</p>
                <p className="text-[12px] text-muted-foreground">{d.label}</p>
              </li>
            ))}
          </ul>
          {moodWeeks.length > 0 && (
            <ul className="mt-4 divide-y divide-border/60 text-[13.5px]">
              {moodWeeks.slice(-4).map((r) => (
                <li key={r.week_start} className="flex justify-between py-2">
                  <span className="text-muted-foreground">{format(new Date(r.week_start), 'd MMM')}</span>
                  <span className="text-foreground">{t('orgInsights.moodStress', 'Mood {{m}}/10 · Stress {{s}}/10', { m: r.avg_mood, s: r.avg_stress ?? '–' })}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <p className="flex items-start gap-3 rounded-[20px] border border-border/70 bg-card p-5">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>
            <span className="block text-[15px] font-semibold text-foreground">{t('orgInsights.notEnoughTitle', 'Not enough people yet')}</span>
            <span className="block text-[13px] text-muted-foreground">{t('orgInsights.notEnoughBody', 'Mood, stress and wellbeing show once 5 or more people take part, so no one can be singled out.')}</span>
          </span>
        </p>
      )}

      <button type="button" onClick={() => void downloadReport()} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-card text-[15px] font-semibold text-foreground hover:bg-muted/40">
        <Download className="h-4 w-4" aria-hidden="true" /> {t('orgInsights.download', 'Download report (PDF)')}
      </button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-[12.5px] text-muted-foreground">
        <Lock className="h-3.5 w-3.5" aria-hidden="true" /> {t('orgInsights.privacy', 'Only totals are shown. No one’s own answers are ever visible.')}
      </p>
    </div>
  );
}
