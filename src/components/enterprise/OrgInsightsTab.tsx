import { enGB } from 'date-fns/locale';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AdminList, AdminRow, adminLabel } from '@/components/admin/AdminList';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { Button } from '@/components/ui/button';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useOrgWeeks } from '@/hooks/useOrgWeeks';
import { useSay } from '@/i18n/plain';
import { supabase } from '@/integrations/supabase/client';
import { format } from '@/lib/dateFormat';
import { pdfInOwnLanguage, pdfT } from '@/lib/pdfWords';
import { OrgWeeksChart, useWeeksTrend } from './OrgWeeksChart';

interface TeamRow {
  department_id: string;
  name: string;
  members: number;
  active: number | null;
}

const PERIODS = [4, 8, 12] as const;

/** How many people use Theralink, by week and by team. Totals only, never a person and never a wellbeing score. */
export function OrgInsightsTab({ organizationId, organizationName, onInvite }: { organizationId: string; organizationName: string; onInvite: () => void }) {
  const { t } = useTranslation('enterprise');
  const say = useSay();
  const [weeks, setWeeks] = useState<(typeof PERIODS)[number]>(8);
  const { rows, ended, failed, retry } = useOrgWeeks(organizationId, weeks);
  const trendText = useWeeksTrend(rows);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const { failed: teamsFailed, setFailed: setTeamsFailed, attempt, retry: retryTeams } = useLoadAttempt();

  useEffect(() => {
    let live = true;
    (supabase as any).rpc('org_team_activity', { p_org_id: organizationId, p_days: 7 }).then(({ data, error }: { data: TeamRow[] | null; error: { message?: string } | null }) => {
      if (!live) return;
      setTeamsFailed(!!error && !error.message?.includes('licence ended'));
      if (!error) setTeams(data ?? []);
    });
    return () => { live = false; };
  }, [organizationId, attempt, setTeamsFailed]);

  if (ended) return <p className="text-[17px] text-foreground">{say('Your plan has ended. Open More to start it again.')}</p>;
  if (failed) return <LoadFailed onRetry={retry} />;
  if (!rows) return <div className="flex justify-center py-12"><BrandLoader /></div>;

  if (rows.every((r) => !r.active_members && !r.check_ins && !r.tools_completed)) {
    return (
      <section aria-labelledby="org-nothing">
        <div className="rounded-[22px] border border-card-border bg-card p-6">
          <h2 id="org-nothing" className="font-display text-[22px] font-normal text-foreground">{say('Nothing to show yet')}</h2>
          <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">{say('Totals appear here once your people join and start using Theralink.')}</p>
        </div>
        <Button className="mt-5 h-12 w-full rounded-full bg-forest text-[15px] text-forest-foreground hover:bg-forest/90" onClick={onInvite}>{t('orgInviteManager.inviteTitle')}</Button>
      </section>
    );
  }

  const now = rows[rows.length - 1];
  const share = (tm: TeamRow) => Math.round(((tm.active ?? 0) / Math.max(1, tm.members)) * 100);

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
    line(`${words('orgInsights.activeThisWeek', 'Active this week')}: ${now?.active_members ?? 0}`);
    line(`${words('orgInsights.checkInsThisWeek', 'Check-ins this week')}: ${now?.check_ins ?? 0}`);
    line(`${words('orgInsights.practicesThisWeek', 'Practices finished')}: ${now?.tools_completed ?? 0}`);
    y += 4;
    line(words('orgInsights.weeksTitle', 'People using Theralink each week'), 12, true);
    rows.forEach((r) => line(`${format(new Date(r.week_start), 'd MMM', printedDates)}: ${r.active_members} ${words('orgInsights.active', 'active')}, ${r.check_ins} ${words('orgInsights.checkIns', 'check-ins')}`));
    if (teams.length) {
      y += 4;
      line(words('orgInsights.byTeam', 'By team'), 12, true);
      teams.forEach((tm) => line(`${tm.name}: ${tm.active === null ? words('orgInsights.teamTooSmall', 'Too small to show (under 5 people)') : `${share(tm)}% ${words('orgInsights.activeShort', 'active')}`}`));
    }
    y += 6;
    line(words('orgInsights.privacy', 'Only totals are shown. No one’s own answers are ever visible.'), 9);
    doc.save(`theralink-insights-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  };

  return (
    <div className="space-y-10">
      <section aria-labelledby="org-weeks">
        <h2 id="org-weeks" className="font-display text-[24px] font-normal text-foreground">{t('orgInsights.weeksTitle', 'People using Theralink each week')}</h2>
        {trendText && <p className="mt-2 text-[16px] text-muted-foreground">{trendText}</p>}
        <div role="group" aria-label={t('orgInsights.periodLabel', 'Time period')} className="my-5 flex gap-2">
          {PERIODS.map((p) => (
            <button key={p} type="button" aria-pressed={weeks === p} onClick={() => setWeeks(p)} className={`min-h-11 rounded-full px-4 text-[14px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${weeks === p ? 'bg-forest text-forest-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
              {t('orgInsights.weeksShort', '{{n}} wks', { n: p })}
            </button>
          ))}
        </div>
        <OrgWeeksChart rows={rows} numbers />
      </section>

      <section aria-labelledby="org-this-week">
        <h2 id="org-this-week" className={adminLabel}>{t('orgInsights.thisWeekLabel', 'This week')}</h2>
        <AdminList>
          <AdminRow title={t('orgInsights.activeThisWeek', 'Active this week')} value={now?.active_members ?? 0} />
          <AdminRow title={t('orgInsights.checkInsThisWeek', 'Check-ins this week')} value={now?.check_ins ?? 0} />
          <AdminRow title={t('orgInsights.practicesThisWeek', 'Practices finished')} value={now?.tools_completed ?? 0} />
        </AdminList>
      </section>

      {teamsFailed ? <LoadFailed onRetry={retryTeams} /> : teams.length > 0 && (
        <section aria-labelledby="org-teams">
          <h2 id="org-teams" className={adminLabel}>{t('orgInsights.byTeam', 'By team')}</h2>
          <AdminList>
            {teams.map((tm) => tm.active === null
              ? <AdminRow key={tm.department_id} title={tm.name} sub={t('orgInsights.teamTooSmall', 'Too small to show (under 5 people)')} />
              : <AdminRow key={tm.department_id} title={tm.name} value={t('orgInsights.teamActive', '{{pct}}% active', { pct: share(tm) })} />)}
          </AdminList>
        </section>
      )}

      <div>
        <Button variant="outline" className="h-12 w-full rounded-full text-[15px]" onClick={() => void downloadReport()}>{t('orgInsights.download', 'Download report (PDF)')}</Button>
        <p className="mt-4 text-center text-[14px] text-muted-foreground">{t('orgInsights.privacy', 'Only totals are shown. No one’s own answers are ever visible.')}</p>
      </div>
    </div>
  );
}
