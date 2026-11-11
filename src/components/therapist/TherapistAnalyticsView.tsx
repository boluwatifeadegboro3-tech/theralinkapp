import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity, TrendingUp, TrendingDown, Users, ClipboardCheck, CalendarDays, UserX } from 'lucide-react';
import type { Client, Assignment } from './types';
import { CaseloadHealth } from './CaseloadHealth';

interface TherapistAnalyticsViewProps {
  activeClients: Client[];
  assignments: Assignment[];
  sessionsThisWeek: number;
  /** % of resolved sessions (completed + no-show) over the last 30 days that were no-shows. null when there's no resolved-session data yet to compute a rate from. */
  noShowRate?: number | null;
  /** Jumps to Clients, pre-filtered to low-engagement clients, from CaseloadHealth's disengaged bucket. */
  onViewDisengagedClients?: () => void;
}

/**
 * Therapist Analytics view — aggregate caseload signals only, no per-client PHI.
 * Composes existing CaseloadHealth with headline metrics derived from loaded data.
 */
export function TherapistAnalyticsView({ activeClients, assignments, sessionsThisWeek, noShowRate, onViewDisengagedClients }: TherapistAnalyticsViewProps) {
  const { t } = useTranslation('therapist');
  const metrics = useMemo(() => {
    const total = activeClients.length;
    const withRisk = activeClients.filter((c) => c.hasRiskFlag).length;
    const moodUp = activeClients.filter((c) => c.moodTrend === 'up').length;
    const moodDown = activeClients.filter((c) => c.moodTrend === 'down').length;
    const engagedHigh = activeClients.filter((c) => c.engagementLevel === 'high').length;

    const completed = assignments.filter((a) => a.status === 'completed').length;
    const totalAssign = assignments.length || 1;
    const completionRate = Math.round((completed / totalAssign) * 100);

    const avgMood = (() => {
      const scores = activeClients
        .map((c) => c.lastCheckIn?.mood_int)
        .filter((v): v is number => typeof v === 'number');
      if (!scores.length) return null;
      return (scores.reduce((s, n) => s + n, 0) / scores.length).toFixed(1);
    })();

    return { total, withRisk, moodUp, moodDown, engagedHigh, completionRate, avgMood };
  }, [activeClients, assignments]);

  return (
    <div className="p-4 sm:p-6 max-w-[1280px] mx-auto w-full space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" /> {t('therapistAnalyticsView.title')}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t('therapistAnalyticsView.description')}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard icon={Users} label={t('therapistAnalyticsView.activeClients')} value={metrics.total.toString()} />
        <MetricCard
          icon={TrendingUp}
          label={t('therapistAnalyticsView.moodTrendingUp')}
          value={metrics.moodUp.toString()}
          hint={metrics.total > 0 ? `${Math.round((metrics.moodUp / metrics.total) * 100)}%` : undefined}
          tone="positive"
        />
        <MetricCard
          icon={TrendingDown}
          label={t('therapistAnalyticsView.moodTrendingDown')}
          value={metrics.moodDown.toString()}
          hint={metrics.total > 0 ? `${Math.round((metrics.moodDown / metrics.total) * 100)}%` : undefined}
          tone={metrics.moodDown > 0 ? 'warning' : 'neutral'}
        />
        <MetricCard
          icon={Activity}
          label={t('therapistAnalyticsView.riskFlags')}
          value={metrics.withRisk.toString()}
          tone={metrics.withRisk > 0 ? 'alert' : 'neutral'}
        />
        <MetricCard icon={ClipboardCheck} label={t('therapistAnalyticsView.homeworkCompletion')} value={`${metrics.completionRate}%`} />
        <MetricCard icon={CalendarDays} label={t('therapistAnalyticsView.sessionsThisWeek')} value={sessionsThisWeek.toString()} />
        {noShowRate !== null && noShowRate !== undefined && (
          <MetricCard
            icon={UserX}
            label={t('therapistAnalyticsView.noShowRate')}
            value={`${noShowRate}%`}
            hint={t('therapistAnalyticsView.last30Days')}
            tone={noShowRate > 0 ? 'warning' : 'neutral'}
          />
        )}
        <MetricCard icon={TrendingUp} label={t('therapistAnalyticsView.highlyEngaged')} value={metrics.engagedHigh.toString()} />
        <MetricCard icon={Activity} label={t('therapistAnalyticsView.avgLatestMood')} value={metrics.avgMood ?? '—'} hint={t('therapistAnalyticsView.scaleHint')} />
      </div>

      <CaseloadHealth clients={activeClients} onDisengagedClick={onViewDisengagedClients} />

      <div className="rounded-2xl border bg-card p-5 text-xs text-muted-foreground">
        {t('therapistAnalyticsView.footerNote')}
      </div>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'neutral',
}: {
  icon: typeof Activity;
  label: string;
  value: string;
  hint?: string;
  tone?: 'neutral' | 'positive' | 'warning' | 'alert';
}) {
  const toneClass =
    tone === 'positive'
      ? 'text-green-600'
      : tone === 'warning'
      ? 'text-amber-600'
      : tone === 'alert'
      ? 'text-destructive'
      : 'text-foreground';
  return (
    <div className="rounded-2xl border bg-card p-4">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className={`mt-2 text-2xl font-semibold ${toneClass}`}>{value}</div>
      {hint && <div className="text-[11px] text-muted-foreground mt-0.5">{hint}</div>}
    </div>
  );
}
