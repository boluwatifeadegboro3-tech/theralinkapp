import { Users, AlertTriangle, FileText, Calendar } from 'lucide-react';
import type { Client, Assignment } from './types';

interface TherapistStatsGridProps {
  activeClients: Client[];
  assignments?: Assignment[];
  sessionsThisWeek?: number;
}

export function TherapistStatsGrid({ activeClients, assignments = [], sessionsThisWeek = 0 }: TherapistStatsGridProps) {
  const needsAttention = activeClients.filter(c => c.hasRiskFlag || c.moodTrend === 'down' || c.engagementLevel === 'low').length;
  const pendingReflections = assignments.filter(a => a.status === 'pending' || a.status === 'assigned').length;

  const attentionDot = needsAttention > 0 ? 'bg-destructive' : 'bg-green-500';
  const pendingDot = pendingReflections > 0 ? 'bg-amber-500' : 'bg-green-500';

  const stats = [
    {
      label: 'Active Clients',
      value: activeClients.length,
      icon: Users,
      dot: 'bg-green-500',
    },
    {
      label: 'Needs Attention',
      value: needsAttention,
      icon: AlertTriangle,
      dot: attentionDot,
    },
    {
      label: 'Pending Reflections',
      value: pendingReflections,
      icon: FileText,
      dot: pendingDot,
    },
    {
      label: 'Sessions This Week',
      value: sessionsThisWeek,
      icon: Calendar,
      dot: 'bg-primary',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-2xl border border-border bg-card p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="w-9 h-9 rounded-xl bg-primary/8 flex items-center justify-center">
              <stat.icon className="h-4 w-4 text-primary" />
            </div>
            <span className={`w-2 h-2 rounded-full ${stat.dot}`} />
          </div>
          <p className="text-2xl sm:text-3xl font-bold tracking-tight leading-none text-foreground">
            {stat.value}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1.5 font-medium">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
