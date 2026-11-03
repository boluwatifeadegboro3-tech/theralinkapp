import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, TrendingUp, BarChart3, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Client, Assignment } from './types';

interface PracticeInsightsGridProps {
  clients: Client[];
  assignments: Assignment[];
  onViewClients?: () => void;
}

export function PracticeInsightsGrid({ clients, assignments, onViewClients }: PracticeInsightsGridProps) {
  const { t } = useTranslation('therapist');
  const insights = useMemo(() => {
    const missedCheckIns = clients.filter(c => {
      if (!c.lastCheckIn) return true;
      // eslint-disable-next-line react-hooks/purity -- reads wall-clock time to bucket "missed check-in" at >=3 days; a millisecond of drift across a concurrent double-render never changes the bucket
      const days = Math.floor((Date.now() - new Date(c.lastCheckIn.created_at).getTime()) / (1000 * 60 * 60 * 24));
      return days >= 3;
    }).length;
    const decliningMood = clients.filter(c => c.moodTrend === 'down').length;
    const riskFlags = clients.filter(c => c.hasRiskFlag).length;
    const needsAttention = new Set([
      ...clients.filter(c => c.hasRiskFlag).map(c => c.id),
      ...clients.filter(c => c.moodTrend === 'down').map(c => c.id),
      ...clients.filter(c => {
        if (!c.lastCheckIn) return true;
        // eslint-disable-next-line react-hooks/purity -- same wall-clock bucketing as missedCheckIns above
        return Math.floor((Date.now() - new Date(c.lastCheckIn.created_at).getTime()) / (1000 * 60 * 60 * 24)) >= 3;
      }).map(c => c.id),
    ]).size;

    // Engagement
    const activeWithCheckIn = clients.filter(c => c.lastCheckIn).length;
    const engagementPct = clients.length > 0 ? Math.round((activeWithCheckIn / clients.length) * 100) : 0;

    // Progress
    const improving = clients.filter(c => c.moodTrend === 'up').length;
    const stable = clients.filter(c => c.moodTrend === 'stable' && !c.hasRiskFlag && c.engagementLevel !== 'low').length;
    const needsReview = clients.filter(c => c.hasRiskFlag || c.moodTrend === 'down' || c.engagementLevel === 'low').length;

    // Activity
    const completedAssignments = assignments.filter(a => a.status === 'completed').length;
    const pendingAssignments = assignments.filter(a => a.status === 'pending' || a.status === 'assigned').length;

    return { needsAttention, missedCheckIns, decliningMood, riskFlags, engagementPct, improving, stable, needsReview, completedAssignments, pendingAssignments };
  }, [clients, assignments]);

  const total = insights.improving + insights.stable + insights.needsReview || 1;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* 1. Clients Needing Attention */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-destructive/10 flex items-center justify-center">
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">{t('practiceInsightsGrid.attentionTitle')}</h3>
        </div>
        <p className="text-3xl font-bold text-foreground">{insights.needsAttention}</p>
        <div className="space-y-1 text-xs text-muted-foreground">
          {insights.missedCheckIns > 0 && <p>{t('practiceInsightsGrid.missedCheckIns', { count: insights.missedCheckIns })}</p>}
          {insights.decliningMood > 0 && <p>{t('practiceInsightsGrid.decliningMood', { count: insights.decliningMood })}</p>}
          {insights.riskFlags > 0 && <p>{t('practiceInsightsGrid.riskFlags', { count: insights.riskFlags })}</p>}
          {insights.needsAttention === 0 && <p className="text-green-600">{t('practiceInsightsGrid.allOnTrack')}</p>}
        </div>
        {onViewClients && insights.needsAttention > 0 && (
          <Button variant="outline" size="sm" onClick={onViewClients} className="w-full mt-1">
            {t('practiceInsightsGrid.viewClients')}
          </Button>
        )}
      </div>

      {/* 2. Engagement Health */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <TrendingUp className="h-4 w-4 text-primary" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">{t('practiceInsightsGrid.engagementTitle')}</h3>
        </div>
        <div className="flex items-baseline gap-2">
          <p className="text-3xl font-bold text-foreground">{insights.engagementPct}%</p>
          <span className="text-xs text-green-600 flex items-center gap-0.5">
            <ArrowUpRight className="h-3 w-3" /> {t('practiceInsightsGrid.active')}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">{t('practiceInsightsGrid.engagementHint')}</p>
      </div>

      {/* 3. Progress Overview */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <BarChart3 className="h-4 w-4 text-emerald-600" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">{t('practiceInsightsGrid.progressTitle')}</h3>
        </div>
        <div className="flex h-3 rounded-full overflow-hidden bg-muted">
          {insights.improving > 0 && (
            <div className="bg-green-500 transition-all" style={{ width: `${(insights.improving / total) * 100}%` }} />
          )}
          {insights.stable > 0 && (
            <div className="bg-primary transition-all" style={{ width: `${(insights.stable / total) * 100}%` }} />
          )}
          {insights.needsReview > 0 && (
            <div className="bg-destructive transition-all" style={{ width: `${(insights.needsReview / total) * 100}%` }} />
          )}
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" /> {t('practiceInsightsGrid.improving', { count: insights.improving })}</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary" /> {t('practiceInsightsGrid.stable', { count: insights.stable })}</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-destructive" /> {t('practiceInsightsGrid.review', { count: insights.needsReview })}</span>
        </div>
      </div>

      {/* 4. Between sessions Activity */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 flex items-center justify-center">
            <Activity className="h-4 w-4 text-purple-600" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">{t('practiceInsightsGrid.activityTitle')}</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-2xl font-bold text-foreground">{insights.completedAssignments}</p>
            <p className="text-[11px] text-muted-foreground">{t('practiceInsightsGrid.reflectionsCompleted')}</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{insights.pendingAssignments}</p>
            <p className="text-[11px] text-muted-foreground">{t('practiceInsightsGrid.pendingResponses')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
