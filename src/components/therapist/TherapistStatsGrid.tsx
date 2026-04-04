import { Users, AlertTriangle, TrendingUp, Activity } from 'lucide-react';
import type { Client } from './types';

interface TherapistStatsGridProps {
  activeClients: Client[];
}

export function TherapistStatsGrid({ activeClients }: TherapistStatsGridProps) {
  const needsAttention = activeClients.filter(c => c.hasRiskFlag || c.moodTrend === 'down' || c.engagementLevel === 'low').length;

  const upCount = activeClients.filter(c => c.moodTrend === 'up').length;
  const downCount = activeClients.filter(c => c.moodTrend === 'down').length;
  const moodLabel = downCount > upCount ? 'Declining' : upCount > downCount ? 'Improving' : 'Stable';
  const moodEmoji = downCount > upCount ? '↓' : upCount > downCount ? '↑' : '↔️';
  const moodColor = downCount > upCount ? 'text-destructive' : upCount > downCount ? 'text-green-600 dark:text-green-400' : 'text-foreground';
  const moodDot = downCount > upCount ? 'bg-destructive' : upCount > downCount ? 'bg-green-500' : 'bg-amber-500';

  const engaged = activeClients.filter(c => c.engagementLevel === 'high' || c.engagementLevel === 'medium').length;
  const engagementRate = activeClients.length > 0 ? Math.round((engaged / activeClients.length) * 100) : 0;
  const engDot = engagementRate >= 70 ? 'bg-green-500' : engagementRate >= 40 ? 'bg-amber-500' : 'bg-destructive';

  const attentionDot = needsAttention > 0 ? 'bg-destructive' : 'bg-green-500';

  const stats = [
    {
      label: 'Clients Engaged',
      value: activeClients.length,
      icon: Users,
      dot: 'bg-primary',
    },
    {
      label: 'Requiring Attention',
      value: needsAttention,
      suffix: needsAttention > 0 ? ' ⚠️' : '',
      icon: AlertTriangle,
      dot: attentionDot,
    },
    {
      label: 'Overall Mood Trend',
      value: `${moodLabel} ${moodEmoji}`,
      icon: TrendingUp,
      dot: moodDot,
      valueClass: moodColor,
    },
    {
      label: 'Client Engagement',
      value: `${engagementRate}%`,
      icon: Activity,
      dot: engDot,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-2xl border bg-card p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="w-9 h-9 rounded-xl bg-primary/8 flex items-center justify-center">
              <stat.icon className="h-4 w-4 text-primary" />
            </div>
            <span className={`w-2 h-2 rounded-full ${stat.dot}`} />
          </div>
          <p className={`text-2xl sm:text-3xl font-bold tracking-tight leading-none ${stat.valueClass || 'text-foreground'}`}>
            {stat.value}{stat.suffix || ''}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1.5 font-medium">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
