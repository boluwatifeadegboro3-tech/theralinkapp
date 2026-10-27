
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
    <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-5 border-y border-border py-5 mb-8">
      <div className="min-w-0">
        <div>
          <StatValue value={stats.totalUsers} loading={loading} className="text-3xl font-bold text-primary" />
          <div className="text-sm text-muted-foreground">{t('statsGrid.totalUsers')}</div>
        </div>
      </div>
      <div className="min-w-0">
        <div>
          <StatValue value={stats.activeCheckIns} loading={loading} className="text-3xl font-bold text-foreground" />
          <div className="text-sm text-muted-foreground">{t('statsGrid.checkInsToday')}</div>
        </div>
      </div>
      <div className="min-w-0">
        <div>
          <StatValue value={stats.activeCircleMembers} loading={loading} className="text-3xl font-bold text-foreground" />
          <div className="text-sm text-muted-foreground">{t('statsGrid.activeMembers')}</div>
        </div>
      </div>
      <div className="min-w-0">
        <div>
          <StatValue value={stats.unresolvedFlags} loading={loading} className="text-3xl font-bold text-destructive" />
          <div className="text-sm text-muted-foreground">{t('statsGrid.flags')}</div>
        </div>
      </div>
    </div>
  );
}
