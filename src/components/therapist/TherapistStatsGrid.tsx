import { Users, Clock, Clipboard, AlertTriangle, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { subDays } from 'date-fns';
import type { Client, Assignment } from './types';

interface TherapistStatsGridProps {
  activeClients: Client[];
  pendingClients: Client[];
  assignments: Assignment[];
}

export function TherapistStatsGrid({ activeClients, pendingClients, assignments }: TherapistStatsGridProps) {
  const activeAssignments = assignments.filter(a => a.status !== 'completed').length;
  const completedAssignments = assignments.filter(a => a.status === 'completed').length;
  const clientsNeedingAttention = activeClients.filter(c => c.hasRiskFlag).length;

  // Clients who checked in within the last 7 days
  const recentlyActive = activeClients.filter(c =>
    c.lastCheckIn && new Date(c.lastCheckIn.created_at) >= subDays(new Date(), 7)
  ).length;

  const stats = [
    {
      label: 'Active Clients',
      value: activeClients.length,
      sub: recentlyActive > 0 ? `${recentlyActive} active this week` : 'No recent activity',
      icon: Users,
      iconBg: 'bg-primary/10',
      iconColor: 'text-primary',
      badge: null,
    },
    {
      label: 'Pending Invites',
      value: pendingClients.length,
      sub: pendingClients.length > 0 ? 'Awaiting client acceptance' : 'No pending invites',
      icon: Clock,
      iconBg: 'bg-warning/10',
      iconColor: 'text-warning',
      badge: pendingClients.length > 0 ? pendingClients.length : null,
    },
    {
      label: 'Assignments',
      value: activeAssignments,
      sub: completedAssignments > 0 ? `${completedAssignments} completed` : 'Active tasks assigned',
      icon: Clipboard,
      iconBg: 'bg-accent/10',
      iconColor: 'text-accent-foreground',
      badge: null,
    },
    {
      label: 'Needs Attention',
      value: clientsNeedingAttention,
      sub: clientsNeedingAttention > 0 ? 'Risk flags detected' : 'All clients stable',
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
