import { useTranslation } from 'react-i18next';
import { Lock } from 'lucide-react';

interface OrgAnalytics {
  totalMembers: number;
  averageMoodScore: number;
  averageStressScore: number;
  wellBeingDistribution: { good: number; moderate: number; low: number };
  engagementRate: number;
  assessmentCompletionRate: number;
  moodTrend: 'up' | 'down' | 'stable';
  checkInsThisWeek: number;
  modulesCompletedThisWeek: number;
  peopleCheckedIn?: number;
  peopleWithWellbeing?: number;
}

interface OrgDashboardProps {
  organization: { id: string; name: string; type: string };
  analytics: OrgAnalytics | null;
  memberCount: number;
  license: { seat_count: number; used_seats: number } | null;
}

/** Smallest group whose totals are shown, so no one person can be singled out. */
export const MIN_GROUP = 5;

function Tile({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-[20px] border border-border/70 bg-card p-4">
      <p className="font-display text-[28px] leading-none text-foreground">{value}</p>
      <p className="mt-1.5 text-[13px] text-muted-foreground">{label}</p>
    </div>
  );
}

const sectionLabel = 'px-1 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground';

export function OrgDashboard({ analytics, memberCount }: OrgDashboardProps) {
  const { t } = useTranslation('enterprise');
  const checkedIn = analytics?.peopleCheckedIn ?? 0;
  const scored = analytics?.peopleWithWellbeing ?? 0;
  const showMood = checkedIn >= MIN_GROUP && !!analytics?.averageMoodScore;
  const dist = analytics?.wellBeingDistribution;
  const showDist = scored >= MIN_GROUP && !!dist;
  const bands = dist ? [
    { key: 'good', label: t('orgDashboard.good'), value: dist.good, cls: 'bg-forest' },
    { key: 'moderate', label: t('orgDashboard.moderate'), value: dist.moderate, cls: 'bg-sage' },
    { key: 'low', label: t('orgDashboard.low'), value: dist.low, cls: 'bg-destructive/70' },
  ] : [];

  return (
    <div className="space-y-5">
      <section aria-labelledby="org-week" className="space-y-2">
        <h2 id="org-week" className={sectionLabel}>{t('orgDashboard.thisWeek', 'This week')}</h2>
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <Tile value={String(memberCount)} label={t('orgDashboard.activeMembersShort', 'Active members')} />
          <Tile value={analytics ? `${Math.round(analytics.engagementRate || 0)}%` : '–'} label={t('orgDashboard.usedTheralink', 'Used Theralink')} />
          <Tile value={String(analytics?.checkInsThisWeek ?? 0)} label={t('orgDashboard.checkIns', 'Check-ins')} />
          <Tile value={String(analytics?.modulesCompletedThisWeek ?? 0)} label={t('orgDashboard.lessonsFinished', 'Lessons finished')} />
          {showMood && analytics && (
            <>
              <Tile value={analytics.averageMoodScore.toFixed(1)} label={t('orgDashboard.avgMoodShort', 'Average mood (1–10)')} />
              <Tile value={analytics.averageStressScore.toFixed(1)} label={t('orgDashboard.avgStressShort', 'Average stress (1–10)')} />
            </>
          )}
        </div>
      </section>

      <section aria-labelledby="org-wellbeing" className="space-y-2">
        <h2 id="org-wellbeing" className={sectionLabel}>{t('orgDashboard.teamWellbeing', 'Team wellbeing')}</h2>
        <div className="rounded-[20px] border border-border/70 bg-card p-4">
          {showDist ? (
            <>
              <div className="flex h-3 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                {bands.map((b) => <span key={b.key} className={b.cls} style={{ width: `${b.value}%` }} />)}
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                {bands.map((b) => (
                  <div key={b.key}>
                    <dt className="text-[13px] text-muted-foreground">{b.label}</dt>
                    <dd className="font-display text-xl text-foreground">{Math.round(b.value)}%</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground" aria-hidden="true"><Lock className="h-4 w-4" /></span>
              <div>
                <p className="text-[15px] font-semibold text-foreground">{t('orgDashboard.notEnoughYet', 'Not enough check-ins yet')}</p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">{t('orgDashboard.groupRule', 'Shown once {{count}} or more people check in, so no one can be singled out.', { count: MIN_GROUP })}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <p className="flex items-center justify-center gap-1.5 text-center text-[12.5px] text-muted-foreground">
        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {t('orgDashboard.privacyLine', 'Only totals are shown. No one’s own answers are ever visible.')}
      </p>
    </div>
  );
}
