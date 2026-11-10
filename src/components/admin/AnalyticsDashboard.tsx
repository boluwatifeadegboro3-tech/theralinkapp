import { BrandLoader } from '@/components/BrandLoader';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Collapsible, CollapsibleContent, CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  RefreshCw, TrendingUp, Users, Activity, Briefcase, CreditCard,
  ChevronDown, MapPin,
} from 'lucide-react';
import { useAdminAnalytics } from '@/hooks/useAdminAnalytics';
import {
  UserGrowthChart,
  EngagementMetrics,
  TrackPopularityChart,
  RiskFlagTrends,
  CircleAnalytics,
} from './charts';
import { Trans, useTranslation } from 'react-i18next';

function fmtPct(num: number, denom: number) {
  if (!denom) return '0%';
  return `${Math.round((num / denom) * 100)}%`;
}

export function AnalyticsDashboard() {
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

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-12">
        <BrandLoader className="h-6 w-6" />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-destructive mb-4">{error}</p>
          <Button variant="outline" onClick={refetch}>
            <RefreshCw className="h-4 w-4 mr-2" />
            {t('analyticsDashboard.retry')}
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const totalSourceCount = data.signupSources.reduce((s, r) => s + r.count, 0);

  const kpis = [
    { icon: Users, label: t('analyticsDashboard.kpiTotalUsers'), value: data.totalUsers.toLocaleString(), hint: t('analyticsDashboard.kpiTotalUsersHint') },
    { icon: TrendingUp, label: t('analyticsDashboard.kpiNewThisWeek'), value: data.newUsersThisWeek.toLocaleString(), hint: t('analyticsDashboard.kpiNewThisWeekHint', { sign: data.userGrowthPercent >= 0 ? '+' : '', percent: Math.round(data.userGrowthPercent) }) },
    { icon: Activity, label: t('analyticsDashboard.kpiActiveThisWeek'), value: data.weeklyActiveUsers.toLocaleString(), hint: t('analyticsDashboard.kpiActiveThisWeekHint') },
    { icon: Briefcase, label: t('analyticsDashboard.kpiTherapistsSignedUp'), value: data.totalTherapists.toLocaleString(), hint: t('analyticsDashboard.kpiTherapistsSignedUpHint') },
    { icon: CreditCard, label: t('analyticsDashboard.kpiPayingTherapists'), value: data.paidTherapists.toLocaleString(), hint: t('analyticsDashboard.kpiPayingTherapistsHint') },
  ];

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-lg font-semibold">{t('analyticsDashboard.heading')}</h2>
          <p className="text-xs text-muted-foreground">{t('analyticsDashboard.subheading')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={dateRange.toString()}
            onValueChange={(value) => setDateRange(parseInt(value))}
          >
            <SelectTrigger className="w-[140px]" aria-label={t('analyticsDashboard.dateRangeAriaLabel')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">{t('analyticsDashboard.range7')}</SelectItem>
              <SelectItem value="14">{t('analyticsDashboard.range14')}</SelectItem>
              <SelectItem value="30">{t('analyticsDashboard.range30')}</SelectItem>
              <SelectItem value="90">{t('analyticsDashboard.range90')}</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={refetch} disabled={loading} aria-label={t('analyticsDashboard.refreshAriaLabel')}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {kpis.map(({ icon: Icon, label, value, hint }) => (
          <Card key={label} className="border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground text-xs">
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </div>
              <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
              <div className="mt-1 text-[11px] text-muted-foreground line-clamp-2">{hint}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Growth chart */}
      <UserGrowthChart
        data={data.dailyRegistrations}
        totalUsers={data.totalUsers}
        newUsersThisWeek={data.newUsersThisWeek}
        growthPercent={data.userGrowthPercent}
      />

      {/* Where users come from. admin-only (RLS already enforces) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MapPin className="h-4 w-4 text-primary" />
            {t('analyticsDashboard.whereUsersComeFrom')}
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            <Trans
              t={t}
              i18nKey="analyticsDashboard.attributionDescription"
              components={{ code: <code className="text-[11px]" /> }}
            />
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Source breakdown */}
          <div>
            <h4 className="text-sm font-medium mb-2">{t('analyticsDashboard.channelHeading', { count: totalSourceCount })}</h4>
            {totalSourceCount === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t('analyticsDashboard.noAttributionData')}
              </p>
            ) : (
              <div className="space-y-2">
                {data.signupSources.map((row) => (
                  <div key={row.label} className="flex items-center gap-3">
                    <div className="w-32 text-sm">{sourceLabels[row.label] ?? row.label}</div>
                    <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${(row.count / totalSourceCount) * 100}%` }}
                      />
                    </div>
                    <div className="w-20 text-right text-sm tabular-nums">
                      {row.count} <span className="text-muted-foreground text-xs">({fmtPct(row.count, totalSourceCount)})</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Provider breakdown */}
          {data.signupByProvider.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2">{t('analyticsDashboard.signInMethod')}</h4>
              <div className="grid gap-2 sm:grid-cols-3">
                {data.signupByProvider.map((row) => (
                  <div key={row.label} className="rounded-lg border border-border p-3">
                    <div className="text-xs text-muted-foreground">{providerLabels[row.label] ?? row.label}</div>
                    <div className="text-xl font-semibold mt-1">{row.count}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Top campaigns */}
          {data.topCampaigns.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2">{t('analyticsDashboard.topCampaigns')}</h4>
              <div className="rounded-lg border border-border overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/40 text-xs text-muted-foreground">
                    <tr>
                      <th className="text-left px-3 py-2">{t('analyticsDashboard.utmCampaign')}</th>
                      <th className="text-right px-3 py-2">{t('analyticsDashboard.signUps')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topCampaigns.map((row) => (
                      <tr key={row.label} className="border-t border-border">
                        <td className="px-3 py-2 truncate">{row.label}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{row.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Clinical / advanced breakdown. collapsed by default */}
      <Collapsible open={showAdvanced} onOpenChange={setShowAdvanced}>
        <CollapsibleTrigger asChild>
          <Button variant="outline" className="w-full justify-between">
            <span>{t('analyticsDashboard.advancedToggle')}</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-4 mt-4">
          <div className="grid gap-4 md:grid-cols-2">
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
