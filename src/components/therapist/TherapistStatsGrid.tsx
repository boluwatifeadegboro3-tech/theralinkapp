import { useTranslation } from 'react-i18next';
import { Users, Clipboard, AlertTriangle, TrendingUp, MessageSquare, CalendarCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { subDays } from 'date-fns';
import type { Client, Assignment } from './types';

interface TherapistStatsGridProps {
  activeClients: Client[];
  pendingClients: Client[];
  assignments: Assignment[];
  sessionsThisWeek: number;
}

export function TherapistStatsGrid({ activeClients, pendingClients, assignments, sessionsThisWeek }: TherapistStatsGridProps) {
  const { t } = useTranslation('therapist');

  const unreadCount = activeClients.reduce((sum, c) => sum + (c.unreadMessages ?? 0), 0);
  const activeAssignments = assignments.filter(a => a.status !== 'completed').length;
  const clientsNeedingAttention = activeClients.filter(c => c.hasRiskFlag).length;

  const stats = [
    {
      label: t('stats.activeClients'),
      value: activeClients.length,
      icon: Users,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      label: t('stats.unreadMessages'),
      value: unreadCount,
      icon: MessageSquare,
      color: unreadCount > 0 ? 'text-blue-600' : 'text-muted-foreground',
      bg: unreadCount > 0 ? 'bg-blue-500/10' : 'bg-muted/60',
      badge: unreadCount > 0 ? unreadCount : null,
    },
    {
      label: t('stats.assignments'),
      value: activeAssignments,
      icon: Clipboard,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      label: t('stats.sessionsThisWeek'),
      value: sessionsThisWeek,
      icon: CalendarCheck,
      color: sessionsThisWeek > 0 ? 'text-primary' : 'text-muted-foreground',
      bg: sessionsThisWeek > 0 ? 'bg-primary/10' : 'bg-muted/60',
    },
    {
      label: t('stats.needsAttention'),
      value: clientsNeedingAttention,
      icon: clientsNeedingAttention > 0 ? AlertTriangle : TrendingUp,
      color: clientsNeedingAttention > 0 ? 'text-destructive' : 'text-green-600',
      bg: clientsNeedingAttention > 0 ? 'bg-destructive/10' : 'bg-green-500/10',
    },
  ];

  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-1 mb-4 -mx-1 px-1 md:grid md:grid-cols-5 md:overflow-visible md:snap-none">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex items-center gap-2.5 rounded-xl border bg-card px-3.5 py-2.5 min-w-[140px] snap-start shrink-0 md:min-w-0 md:shrink"
        >
          <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center shrink-0`}>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="text-lg font-bold leading-none">{stat.value}</span>
              {stat.badge && (
                <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4 leading-none">{stat.badge}</Badge>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5 truncate leading-tight">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
