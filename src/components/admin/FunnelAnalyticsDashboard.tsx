import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RefreshCw, TrendingDown, Users, UserPlus, ArrowRight } from 'lucide-react';
import { useAdminFunnelAnalytics } from '@/hooks/useAdminFunnelAnalytics';
import { Skeleton } from '@/components/ui/skeleton';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { useTranslation } from 'react-i18next';

export function FunnelAnalyticsDashboard() {
  const { t } = useTranslation('admin');
  const [dateRange, setDateRange] = useState(30);
  const { data, loading, error, refetch } = useAdminFunnelAnalytics(dateRange);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-80" />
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
            {t('funnelAnalyticsDashboard.retry')}
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const conversionInsight = data.totalVisitors === 0
    ? t('funnelAnalyticsDashboard.noVisitors')
    : t('funnelAnalyticsDashboard.conversionInsight', {
        count: data.totalVisitors,
        completed: data.completedSignups,
        total: data.totalVisitors,
        pct: data.overallConversion.toFixed(0),
      });

  // Find biggest drop-off step
  let biggestDropName = '';
  let biggestDropPct = 0;
  for (let i = 1; i < data.steps.length; i++) {
    const drop = 100 - data.steps[i].conversionRate;
    if (drop > biggestDropPct) {
      biggestDropPct = drop;
      biggestDropName = data.steps[i].name;
    }
  }
  const stepInsight = biggestDropName
    ? t('funnelAnalyticsDashboard.stepInsight', { step: biggestDropName, pct: biggestDropPct.toFixed(0) })
    : t('funnelAnalyticsDashboard.noDropOffs');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingDown className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">{t('funnelAnalyticsDashboard.heading')}</h2>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={dateRange.toString()}
            onValueChange={(value) => setDateRange(parseInt(value))}
          >
            <SelectTrigger className="w-[140px]" aria-label={t('funnelAnalyticsDashboard.dateRangeAriaLabel')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">{t('funnelAnalyticsDashboard.range7')}</SelectItem>
              <SelectItem value="14">{t('funnelAnalyticsDashboard.range14')}</SelectItem>
              <SelectItem value="30">{t('funnelAnalyticsDashboard.range30')}</SelectItem>
              <SelectItem value="90">{t('funnelAnalyticsDashboard.range90')}</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="icon"
            onClick={refetch}
            disabled={loading}
            aria-label={t('funnelAnalyticsDashboard.refreshAriaLabel')}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      <p className="font-serif italic text-foreground/80 text-base">{conversionInsight}</p>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('funnelAnalyticsDashboard.landedOnSignup')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">{data.totalVisitors}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('funnelAnalyticsDashboard.finishedSigningUp')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-success" />
              <span className="text-2xl font-bold">{data.completedSignups}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('funnelAnalyticsDashboard.outOf100Finished')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-amber-500" />
              <span className="text-2xl font-bold">{data.overallConversion.toFixed(0)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Funnel Chart */}
      <Card>
        <CardHeader>
          <CardTitle>{t('funnelAnalyticsDashboard.stepByStep')}</CardTitle>
          <p className="font-serif italic text-foreground/80 text-sm mt-2">{stepInsight}</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.steps.map((step, index) => (
              <div key={step.name} className="flex items-center gap-4">
                <div className="w-40 text-sm font-medium truncate" title={step.name}>
                  {step.name}
                </div>
                <div className="flex-1 relative">
                  <div className="h-8 bg-muted rounded-lg overflow-hidden">
                    <div
                      className="h-full bg-primary/80 rounded-lg transition-all"
                      style={{
                        width: `${(step.count / (data.totalVisitors || 1)) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-between px-3">
                    <span className="text-xs font-medium text-primary-foreground">
                      {step.count}
                    </span>
                  </div>
                </div>
                <div className="w-16 text-right">
                  {index > 0 && (
                    <span className={`text-sm font-medium ${
                      step.conversionRate < 50 ? 'text-destructive' : 'text-success'
                    }`}>
                      {step.conversionRate.toFixed(0)}%
                    </span>
                  )}
                </div>
                {index < data.steps.length - 1 && (
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Daily Events Chart */}
      <Card>
        <CardHeader>
          <CardTitle>{t('funnelAnalyticsDashboard.activityHeading')}</CardTitle>
          <p className="font-serif italic text-foreground/80 text-sm mt-2">{t('funnelAnalyticsDashboard.activityDescription')}</p>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.dailyEvents}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return `${date.getMonth() + 1}/${date.getDate()}`;
                  }}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  labelFormatter={(value) => {
                    const date = new Date(value as string | number);
                    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
