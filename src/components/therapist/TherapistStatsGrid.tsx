import { useTranslation } from 'react-i18next';
import { Users, Clipboard, AlertTriangle, TrendingUp, MessageSquare, CalendarCheck } from 'lucide-react';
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
      ring: 'ring-primary/20',
    },
    {
      label: t('stats.unreadMessages'),
      value: unreadCount,
      icon: MessageSquare,
      color: unreadCount > 0 ? 'text-blue-600 dark:text-blue-400' : 'text-muted-foreground',
      bg: unreadCount > 0 ? 'bg-blue-500/10' : 'bg-muted/50',
      ring: unreadCount > 0 ? 'ring-blue-500/20' : 'ring-border',
      pulse: unreadCount > 0,
    },
    {
      label: t('stats.assignments'),
      value: activeAssignments,
      icon: Clipboard,
      color: 'text-primary',
      bg: 'bg-primary/10',
      ring: 'ring-primary/20',
    },
    {
      label: t('stats.sessionsThisWeek'),
      value: sessionsThisWeek,
      icon: CalendarCheck,
      color: sessionsThisWeek > 0 ? 'text-primary' : 'text-muted-foreground',
      bg: sessionsThisWeek > 0 ? 'bg-primary/10' : 'bg-muted/50',
      ring: sessionsThisWeek > 0 ? 'ring-primary/20' : 'ring-border',
    },
    {
      label: t('stats.needsAttention'),
      value: clientsNeedingAttention,
      icon: clientsNeedingAttention > 0 ? AlertTriangle : TrendingUp,
      color: clientsNeedingAttention > 0 ? 'text-destructive' : 'text-green-600 dark:text-green-400',
      bg: clientsNeedingAttention > 0 ? 'bg-destructive/10' : 'bg-green-500/10',
      ring: clientsNeedingAttention > 0 ? 'ring-destructive/20' : 'ring-green-500/20',
      pulse: clientsNeedingAttention > 0,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 mb-4 sm:grid-cols-3 md:grid-cols-5">
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          className={`group relative rounded-xl border bg-card/80 backdrop-blur-sm p-3 ring-1 ${stat.ring} hover:shadow-md transition-all duration-200 ${i === 4 ? 'col-span-2 sm:col-span-1' : ''}`}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <div className={`w-7 h-7 rounded-lg ${stat.bg} flex items-center justify-center`}>
              <stat.icon className={`h-3.5 w-3.5 ${stat.color}`} />
            </div>
            {stat.pulse && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-destructive animate-pulse" />
            )}
          </div>
          <p className="text-2xl font-bold tracking-tight leading-none text-foreground">{stat.value}</p>
          <p className="text-[11px] text-muted-foreground mt-1 leading-tight">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
