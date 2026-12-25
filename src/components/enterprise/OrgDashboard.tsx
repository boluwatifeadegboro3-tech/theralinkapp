import { useTranslation } from 'react-i18next';
import { Lock } from 'lucide-react';

interface OrgAnalytics {
  totalMembers: number;
  averageMoodScore: number;
  averageStressScore: number;
  engagementRate: number;
  moodTrend: 'up' | 'down' | 'stable';
  checkInsThisWeek: number;
  modulesCompletedThisWeek: number;
  peopleCheckedIn?: number;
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
  const showMood = checkedIn >= MIN_GROUP && !!analytics?.averageMoodScore;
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

      <p className="flex items-center justify-center gap-1.5 text-center text-[12.5px] text-muted-foreground">
        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {t('orgDashboard.privacyLine', 'Only totals are shown. No one’s own answers are ever visible.')}
      </p>
    </div>
  );
}
