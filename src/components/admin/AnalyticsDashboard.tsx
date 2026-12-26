import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useAdminAnalytics } from '@/hooks/useAdminAnalytics';
import { AdminList, AdminRow, adminLabel } from './AdminList';
import {
  UserGrowthChart,
  EngagementMetrics,
  TrackPopularityChart,
  RiskFlagTrends,
  CircleAnalytics,
} from './charts';

function fmtPct(num: number, denom: number) {
  if (!denom) return '0%';
  return `${Math.round((num / denom) * 100)}%`;
}

/** How Theralink is growing. `children` are further sections, shown before the folded detail. */
export function AnalyticsDashboard({ children }: { children?: ReactNode }) {
  const { t } = useTranslation('admin');
  const [dateRange, setDateRange] = useState(30);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const { data, loading, error, refetch } = useAdminAnalytics(dateRange);

  const sourceLabels: Record<string, string> = {
    tiktok: 'TikTok',
    instagram: 'Instagram',
    facebook: 'Facebook',
    google: 'Google',
    youtube: 'YouTube',
    twitter: 'Twitter / X',
    linkedin: 'LinkedIn',
    reddit: 'Reddit',
    search: t('analyticsDashboard.sourceOtherSearch'),
    other: t('analyticsDashboard.sourceOtherReferral'),
    direct: t('analyticsDashboard.sourceDirect'),
  };

  const providerLabels: Record<string, string> = {
    email: t('analyticsDashboard.providerEmail'),
    google: t('analyticsDashboard.providerGoogle'),
    apple: t('analyticsDashboard.providerApple'),
  };

  if (loading && !data) return <Skeleton className="h-72 w-full rounded-[22px]" />;
  if (error || !data) return <LoadFailed onRetry={() => void refetch()} />;

  const totalSourceCount = data.signupSources.reduce((s, r) => s + r.count, 0);

  return (
    <div className="space-y-9">
      <div className="space-y-4">
        <Select value={dateRange.toString()} onValueChange={(value) => setDateRange(parseInt(value))}>
          <SelectTrigger className="h-12 w-auto min-w-44 rounded-full bg-card px-5 text-[16px]" aria-label={t('analyticsDashboard.dateRangeAriaLabel')}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {['7', '14', '30', '90'].map((d) => <SelectItem key={d} value={d}>{t(`analyticsDashboard.range${d}`)}</SelectItem>)}
          </SelectContent>
        </Select>
        <UserGrowthChart
          data={data.dailyRegistrations}
          totalUsers={data.totalUsers}
        />
        <AdminList>
          <AdminRow title={t('analyticsDashboard.kpiNewThisWeek')} sub={t('analyticsDashboard.kpiNewThisWeekHint', { sign: data.userGrowthPercent >= 0 ? '+' : '', percent: Math.round(data.userGrowthPercent) })} value={data.newUsersThisWeek.toLocaleString()} />
          <AdminRow title={t('analyticsDashboard.kpiActiveThisWeek')} sub={t('analyticsDashboard.kpiActiveThisWeekHint')} value={data.weeklyActiveUsers.toLocaleString()} />
          <AdminRow title={t('analyticsDashboard.kpiTherapistsSignedUp')} value={data.totalTherapists.toLocaleString()} />
          <AdminRow title={t('analyticsDashboard.kpiPayingTherapists')} value={data.paidTherapists.toLocaleString()} />
        </AdminList>
      </div>

      <section>
        <h2 className={adminLabel}>{t('analyticsDashboard.whereUsersComeFrom')}</h2>
        {totalSourceCount === 0 ? (
          <p className="rounded-[22px] border border-card-border bg-card px-5 py-6 text-[16px] text-muted-foreground">{t('analyticsDashboard.noAttributionData')}</p>
        ) : (
          <AdminList>
            {data.signupSources.map((row) => (
              <AdminRow key={row.label} title={sourceLabels[row.label] ?? row.label} sub={fmtPct(row.count, totalSourceCount)} value={row.count} />
            ))}
          </AdminList>
        )}
      </section>

      {data.signupByProvider.length > 0 && (
        <section>
          <h2 className={adminLabel}>{t('analyticsDashboard.signInMethod')}</h2>
          <AdminList>
            {data.signupByProvider.map((row) => <AdminRow key={row.label} title={providerLabels[row.label] ?? row.label} value={row.count} />)}
          </AdminList>
        </section>
      )}

      {data.topCampaigns.length > 0 && (
        <section>
          <h2 className={adminLabel}>{t('analyticsDashboard.topCampaigns')}</h2>
          <AdminList>
            {data.topCampaigns.map((row) => <AdminRow key={row.label} title={row.label} value={row.count} />)}
          </AdminList>
        </section>
      )}

      {children}

      {/* Clinical / advanced breakdown. collapsed by default */}
      <Collapsible open={showAdvanced} onOpenChange={setShowAdvanced}>
        <CollapsibleTrigger asChild>
          <Button variant="outline" className="h-auto min-h-14 w-full justify-between whitespace-normal rounded-[22px] bg-card px-5 text-left text-[16px] font-semibold">
            <span>{t('analyticsDashboard.advancedToggle')}</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-4 mt-4">
          <div className="space-y-4">
            <EngagementMetrics
              dailyCheckIns={data.dailyCheckIns}
              dailyActiveUsers={data.dailyActiveUsers}
              weeklyActiveUsers={data.weeklyActiveUsers}
              avgCheckInsPerUser={data.avgCheckInsPerUser}
              checkInGrowthPercent={data.checkInGrowthPercent}
            />
            <TrackPopularityChart
              trackStats={data.trackStats}
              totalModulesCompleted={data.totalModulesCompleted}
              avgModulesPerUser={data.avgModulesPerUser}
            />
            <CircleAnalytics
              circleStats={data.circleStats}
              totalCircleMembers={data.totalCircleMembers}
              activeCircleMembers={data.activeCircleMembers}
            />
            <RiskFlagTrends
              dailyRiskFlags={data.dailyRiskFlags}
              unresolvedFlags={data.unresolvedFlags}
              flagsThisWeek={data.flagsThisWeek}
              resolvedThisWeek={data.resolvedThisWeek}
            />
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
