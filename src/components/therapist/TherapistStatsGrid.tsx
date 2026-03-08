import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, Clock, Clipboard, AlertTriangle, TrendingUp, MessageSquare } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { subDays } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import type { Client, Assignment } from './types';

interface TherapistStatsGridProps {
  activeClients: Client[];
  pendingClients: Client[];
  assignments: Assignment[];
}

export function TherapistStatsGrid({ activeClients, pendingClients, assignments }: TherapistStatsGridProps) {
  const { t } = useTranslation('therapist');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      const { count } = await supabase
        .from('message_notifications')
        .select('id', { count: 'exact', head: true })
        .is('read_at', null);
      setUnreadCount(count ?? 0);
    };
    fetchUnread();
  }, []);

  const activeAssignments = assignments.filter(a => a.status !== 'completed').length;
  const completedAssignments = assignments.filter(a => a.status === 'completed').length;
  const clientsNeedingAttention = activeClients.filter(c => c.hasRiskFlag).length;

  const recentlyActive = activeClients.filter(c =>
    c.lastCheckIn && new Date(c.lastCheckIn.created_at) >= subDays(new Date(), 7)
  ).length;

  const stats = [
    {
      label: t('stats.activeClients'),
      value: activeClients.length,
      sub: recentlyActive > 0
        ? t('stats.activeThisWeek', { count: recentlyActive })
        : t('stats.noRecentActivity'),
      icon: Users,
      iconBg: 'bg-primary/10',
      iconColor: 'text-primary',
      badge: null,
    },
    {
      label: t('stats.unreadMessages'),
      value: unreadCount,
      sub: unreadCount > 0 ? t('stats.awaitingReply') : t('stats.allCaughtUp'),
      icon: MessageSquare,
      iconBg: unreadCount > 0 ? 'bg-blue-500/10' : 'bg-muted',
      iconColor: unreadCount > 0 ? 'text-blue-500' : 'text-muted-foreground',
      badge: unreadCount > 0 ? unreadCount : null,
    },
    {
      label: t('stats.assignments'),
      value: activeAssignments,
      sub: completedAssignments > 0
        ? t('stats.completedCount', { count: completedAssignments })
        : t('stats.activeTasksAssigned'),
      icon: Clipboard,
      iconBg: 'bg-accent/10',
      iconColor: 'text-accent-foreground',
      badge: null,
    },
    {
      label: t('stats.needsAttention'),
      value: clientsNeedingAttention,
      sub: clientsNeedingAttention > 0
        ? t('stats.riskFlagsDetected')
        : t('stats.allClientsStable'),
      icon: clientsNeedingAttention > 0 ? AlertTriangle : TrendingUp,
      iconBg: clientsNeedingAttention > 0 ? 'bg-destructive/10' : 'bg-green-500/10',
      iconColor: clientsNeedingAttention > 0 ? 'text-destructive' : 'text-green-600',
      badge: null,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {stats.map((stat) => (
        <Card key={stat.label} className="relative overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-full ${stat.iconBg} flex items-center justify-center shrink-0`}>
                <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-2xl font-bold leading-none">{stat.value}</p>
                  {stat.badge && (
                    <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">{stat.badge}</Badge>
                  )}
                </div>
                <p className="text-xs font-medium text-foreground mt-0.5">{stat.label}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{stat.sub}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
