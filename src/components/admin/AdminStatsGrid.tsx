import { Card, CardContent } from '@/components/ui/card';
import type { AdminStats } from './types';
import { useTranslation } from 'react-i18next';

interface AdminStatsGridProps {
  stats: AdminStats;
  /** True while the first fetch is still in flight - shows a pulse
      placeholder instead of a real "0" that would otherwise flash before
      the real counts arrive. */
  loading?: boolean;
}

function StatValue({ value, loading, className }: { value: number; loading?: boolean; className: string }) {
  if (loading) {
    return <div className="mx-auto h-8 w-10 rounded bg-muted animate-pulse" />;
  }
  return <div className={className}>{value}</div>;
}

export function AdminStatsGrid({ stats, loading }: AdminStatsGridProps) {
  const { t } = useTranslation('admin');

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <Card>
        <CardContent className="pt-4 text-center">
          <StatValue value={stats.totalUsers} loading={loading} className="text-3xl font-bold text-primary" />
          <div className="text-sm text-muted-foreground">{t('statsGrid.totalUsers')}</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-4 text-center">
          <StatValue value={stats.activeCheckIns} loading={loading} className="text-3xl font-bold text-foreground" />
          <div className="text-sm text-muted-foreground">{t('statsGrid.checkInsToday')}</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-4 text-center">
          <StatValue value={stats.activeCircleMembers} loading={loading} className="text-3xl font-bold text-foreground" />
          <div className="text-sm text-muted-foreground">{t('statsGrid.activeMembers')}</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-4 text-center">
          <StatValue value={stats.unresolvedFlags} loading={loading} className="text-3xl font-bold text-destructive" />
          <div className="text-sm text-muted-foreground">{t('statsGrid.flags')}</div>
        </CardContent>
      </Card>
    </div>
  );
}
