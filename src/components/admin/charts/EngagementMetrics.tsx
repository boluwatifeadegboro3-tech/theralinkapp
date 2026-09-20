import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { Activity, Users, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { format } from '@/lib/dateFormat';
import type { DailyMetric } from '@/hooks/useAdminAnalytics';
import { useTranslation } from 'react-i18next';

interface EngagementMetricsProps {
  dailyCheckIns: DailyMetric[];
  dailyActiveUsers: number;
  weeklyActiveUsers: number;
  avgCheckInsPerUser: number;
  checkInGrowthPercent: number;
}

export function EngagementMetrics({
  dailyCheckIns,
  dailyActiveUsers,
  weeklyActiveUsers,
  avgCheckInsPerUser,
  checkInGrowthPercent,
}: EngagementMetricsProps) {
  const { t } = useTranslation('admin');

  const chartData = useMemo(() => {
    // Show last 14 days for better visualization
    return dailyCheckIns.slice(-14).map(item => ({
      ...item,
      label: format(new Date(item.date), 'MMM d'),
    }));
  }, [dailyCheckIns]);

  const chartConfig = {
    count: {
      label: t('engagementMetrics.chartLabelCheckIns'),
      color: 'hsl(var(--secondary))',
    },
  };

  const TrendIcon = checkInGrowthPercent > 0 ? TrendingUp : checkInGrowthPercent < 0 ? TrendingDown : Minus;
  const trendColor = checkInGrowthPercent > 0 ? 'text-success' : checkInGrowthPercent < 0 ? 'text-destructive' : 'text-muted-foreground';

  const trendWord = checkInGrowthPercent > 0 ? t('engagementMetrics.trendUp') : checkInGrowthPercent < 0 ? t('engagementMetrics.trendDown') : t('engagementMetrics.trendFlat');
  const insight = t('engagementMetrics.insight', {
    count: dailyActiveUsers,
    weekly: weeklyActiveUsers,
    trend: trendWord,
    percent: Math.abs(checkInGrowthPercent).toFixed(0),
  });

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium">{t('engagementMetrics.title')}</CardTitle>
        <CardDescription className="font-serif italic text-foreground/80">{insight}</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Activity className="h-4 w-4 text-primary" />
            </div>
            <div className="text-xl font-bold">{dailyActiveUsers}</div>
            <div className="text-xs text-muted-foreground">{t('engagementMetrics.activeToday')}</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div className="text-xl font-bold">{weeklyActiveUsers}</div>
            <div className="text-xs text-muted-foreground">{t('engagementMetrics.activeThisWeek')}</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="flex items-center justify-center gap-1 mb-1">
              <TrendIcon className={`h-4 w-4 ${trendColor}`} />
            </div>
            <div className={`text-xl font-bold ${trendColor}`}>
              {checkInGrowthPercent > 0 ? '+' : ''}{checkInGrowthPercent.toFixed(0)}%
            </div>
            <div className="text-xs text-muted-foreground">{t('engagementMetrics.vsLastWeek')}</div>
          </div>
        </div>

        <div className="text-sm text-muted-foreground mb-2">
          {t('engagementMetrics.averageCheckIns', { avg: avgCheckInsPerUser.toFixed(1) })}
        </div>

        <ChartContainer config={chartConfig} className="h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <XAxis 
                dataKey="label" 
                tick={{ fontSize: 9 }}
                tickLine={false}
                axisLine={false}
                interval={1}
              />
              <YAxis 
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                width={25}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="count"
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
