import { useMemo } from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, Activity, Users, Eye } from 'lucide-react';
import type { Client, Assignment } from './types';

interface WeeklyInsightsSummaryProps {
  clients: Client[];
  assignments: Assignment[];
}

interface Insight {
  icon: React.ReactNode;
  text: string;
  color: string;
}

export function WeeklyInsightsSummary({ clients, assignments }: WeeklyInsightsSummaryProps) {
  const insights = useMemo(() => {
    const items: Insight[] = [];

    const improving = clients.filter(c => c.moodTrend === 'up').length;
    if (improving > 0) {
      items.push({
        icon: <TrendingUp className="h-3.5 w-3.5" />,
        text: `${improving} client${improving > 1 ? 's' : ''} improving mood`,
        color: 'text-green-600 dark:text-green-400',
      });
    }

    const declining = clients.filter(c => c.moodTrend === 'down').length;
    if (declining > 0) {
      items.push({
        icon: <TrendingDown className="h-3.5 w-3.5" />,
        text: `${declining} client${declining > 1 ? 's' : ''} anxiety / mood decline`,
        color: 'text-destructive',
      });
    }

    const riskClients = clients.filter(c => c.hasRiskFlag).length;
    if (riskClients > 0) {
      items.push({
        icon: <AlertTriangle className="h-3.5 w-3.5" />,
        text: `${riskClients} client${riskClients > 1 ? 's' : ''} with active risk flags`,
        color: 'text-destructive',
      });
    }

    const lowEngagement = clients.filter(c => c.engagementLevel === 'low').length;
    if (lowEngagement > 0) {
      items.push({
        icon: <Activity className="h-3.5 w-3.5" />,
        text: `${lowEngagement} client${lowEngagement > 1 ? 's' : ''} low engagement`,
        color: 'text-amber-600 dark:text-amber-400',
      });
    }

    const completedThisWeek = assignments.filter(a => a.status === 'completed').length;
    if (completedThisWeek > 0) {
      items.push({
        icon: <Activity className="h-3.5 w-3.5" />,
        text: `${completedThisWeek} assignment${completedThisWeek > 1 ? 's' : ''} completed`,
        color: 'text-green-600 dark:text-green-400',
      });
    }

    if (items.length === 0) {
      items.push({
        icon: <Activity className="h-3.5 w-3.5" />,
        text: 'No insights yet — check back as clients engage',
        color: 'text-muted-foreground',
      });
    }

    return items;
  }, [clients, assignments]);

  // Weekly summary stats
  const needsReview = clients.filter(c => c.hasRiskFlag || c.moodTrend === 'down' || c.engagementLevel === 'low').length;
  const showedImprovement = clients.filter(c => c.moodTrend === 'up').length;
  const disengaged = clients.filter(c => c.engagementLevel === 'low').length;

  return (
    <section>
      <h2 className="text-sm font-semibold text-foreground mb-3">This Week's Insights</h2>
      <div className="rounded-xl border bg-card p-4 space-y-2.5">
        {insights.map((insight, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <span className={insight.color}>{insight.icon}</span>
            <span className="text-sm text-foreground">{insight.text}</span>
          </div>
        ))}
      </div>

      {/* Therapist Weekly Summary */}
      <div className="mt-3 rounded-xl border bg-muted/30 p-4">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Weekly Summary</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-primary" />
            <span className="text-sm font-medium">{clients.length}</span>
            <span className="text-xs text-muted-foreground">active</span>
          </div>
          <div className="flex items-center gap-2">
            <Eye className="h-3.5 w-3.5 text-amber-500" />
            <span className="text-sm font-medium">{needsReview}</span>
            <span className="text-xs text-muted-foreground">need review</span>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
            <span className="text-sm font-medium">{showedImprovement}</span>
            <span className="text-xs text-muted-foreground">improved</span>
          </div>
          <div className="flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-destructive" />
            <span className="text-sm font-medium">{disengaged}</span>
            <span className="text-xs text-muted-foreground">disengaged</span>
          </div>
        </div>
      </div>
    </section>
  );
}
