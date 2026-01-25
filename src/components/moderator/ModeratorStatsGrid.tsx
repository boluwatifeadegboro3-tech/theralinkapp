import { Card, CardContent } from '@/components/ui/card';
import type { ModeratorStats } from './types';

interface ModeratorStatsGridProps {
  stats: ModeratorStats;
}

export function ModeratorStatsGrid({ stats }: ModeratorStatsGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <Card>
        <CardContent className="pt-4 text-center">
          <div className="text-3xl font-bold text-destructive">{stats.activeFlags}</div>
          <div className="text-sm text-muted-foreground">Active Risk Flags</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-4 text-center">
          <div className="text-3xl font-bold text-primary">{stats.activeCircles}</div>
          <div className="text-sm text-muted-foreground">Active Circles</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-4 text-center">
          <div className="text-3xl font-bold text-foreground">{stats.recentLogs}</div>
          <div className="text-sm text-muted-foreground">Recent Logs</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-4 text-center">
          <div className="text-3xl font-bold text-safety">{stats.usersWithStrikes}</div>
          <div className="text-sm text-muted-foreground">Users with Strikes</div>
        </CardContent>
      </Card>
    </div>
  );
}
