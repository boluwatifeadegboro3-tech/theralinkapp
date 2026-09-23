import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { format } from '@/lib/dateFormat';
import type { DailyMetric } from '@/hooks/useAdminAnalytics';
import { useTranslation } from 'react-i18next';

interface UserGrowthChartProps {
  data: DailyMetric[];
  totalUsers: number;
  newUsersThisWeek: number;
  growthPercent: number;
}

export function UserGrowthChart({ 
  data, 
  totalUsers, 
  newUsersThisWeek, 
  growthPercent 
}: UserGrowthChartProps) {
  const { t } = useTranslation('admin');

  const chartData = useMemo(() => {
    return data.map(item => ({
      ...item,
      label: format(new Date(item.date), 'MMM d'),
    }));
  }, [data]);

  const chartConfig = {
    count: {
      label: t('userGrowthChart.chartLabelNewUsers'),
      color: 'hsl(var(--primary))',
    },
  };

  const TrendIcon = growthPercent > 0 ? TrendingUp : growthPercent < 0 ? TrendingDown : Minus;
  const trendColor = growthPercent > 0 ? 'text-success' : growthPercent < 0 ? 'text-destructive' : 'text-muted-foreground';

  const trendWord = growthPercent > 0 ? t('userGrowthChart.trendUp') : growthPercent < 0 ? t('userGrowthChart.trendDown') : t('userGrowthChart.trendFlat');
  const insight = t('userGrowthChart.insight', {
    count: newUsersThisWeek,
    trend: trendWord,
    percent: Math.abs(growthPercent).toFixed(0),
  });

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium">{t('userGrowthChart.title')}</CardTitle>
        <CardDescription className="font-serif italic text-foreground/80">{insight}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-2xl font-bold">{totalUsers.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">{t('userGrowthChart.totalPeople')}</div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1">
              <TrendIcon className={`h-4 w-4 ${trendColor}`} />
              <span className={`text-sm font-medium ${trendColor}`}>
                {growthPercent > 0 ? '+' : ''}{growthPercent.toFixed(1)}%
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              {t('userGrowthChart.newThisWeek', { count: newUsersThisWeek })}
            </div>
          </div>
        </div>

        <ChartContainer config={chartConfig} className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <defs>
                <linearGradient id="userGrowthGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="label" 
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis 
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                width={30}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                type="monotone"
                dataKey="count"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#userGrowthGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
