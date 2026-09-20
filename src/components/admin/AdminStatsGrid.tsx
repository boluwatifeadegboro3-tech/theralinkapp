import { Card, CardContent } from '@/components/ui/card';
import type { AdminStats } from './types';
import { useTranslation } from 'react-i18next';

interface AdminStatsGridProps {
  stats: AdminStats;
}

export function AdminStatsGrid({ stats }: AdminStatsGridProps) {
  const { t } = useTranslation('admin');

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <Card>
        <CardContent className="pt-4 text-center">
          <div className="text-3xl font-bold text-primary">{stats.totalUsers}</div>
          <div className="text-sm text-muted-foreground">{t('statsGrid.totalUsers')}</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-4 text-center">
          <div className="text-3xl font-bold text-foreground">{stats.activeCheckIns}</div>
          <div className="text-sm text-muted-foreground">{t('statsGrid.checkInsToday')}</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-4 text-center">
          <div className="text-3xl font-bold text-foreground">{stats.activeCircleMembers}</div>
          <div className="text-sm text-muted-foreground">{t('statsGrid.activeMembers')}</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-4 text-center">
          <div className="text-3xl font-bold text-destructive">{stats.unresolvedFlags}</div>
          <div className="text-sm text-muted-foreground">{t('statsGrid.flags')}</div>
        </CardContent>
      </Card>
    </div>
  );
}
