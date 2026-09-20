import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { format } from '@/lib/dateFormat';
import type { DailyMetric } from '@/hooks/useAdminAnalytics';
import { useTranslation } from 'react-i18next';

interface RiskFlagTrendsProps {
  dailyRiskFlags: DailyMetric[];
  unresolvedFlags: number;
  flagsThisWeek: number;
  resolvedThisWeek: number;
}

export function RiskFlagTrends({
  dailyRiskFlags,
  unresolvedFlags,
  flagsThisWeek,
  resolvedThisWeek,
}: RiskFlagTrendsProps) {
  const { t } = useTranslation('admin');

  const chartData = useMemo(() => {
    return dailyRiskFlags.slice(-14).map(item => ({
      ...item,
      label: format(new Date(item.date), 'MMM d'),
    }));
  }, [dailyRiskFlags]);

  const chartConfig = {
    count: {
      label: t('riskFlagTrends.chartLabelFlags'),
      color: 'hsl(var(--destructive))',
    },
  };

  const resolutionRate = flagsThisWeek > 0
    ? (resolvedThisWeek / flagsThisWeek) * 100
    : 100;

  const insight = unresolvedFlags === 0
    ? t('riskFlagTrends.resolvedInsight', { resolved: resolvedThisWeek, total: flagsThisWeek })
    : t('riskFlagTrends.unresolvedInsight', { count: unresolvedFlags, resolved: resolvedThisWeek, total: flagsThisWeek });

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          {t('riskFlagTrends.title')}
        </CardTitle>
        <CardDescription className="font-serif italic text-foreground/80">{insight}</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="text-center p-3 rounded-lg bg-destructive/10">
            <div className="text-xl font-bold text-destructive">{unresolvedFlags}</div>
            <div className="text-xs text-muted-foreground">{t('riskFlagTrends.stillOpen')}</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="flex items-center justify-center gap-1">
              <Clock className="h-3 w-3 text-muted-foreground" />
            </div>
            <div className="text-xl font-bold">{flagsThisWeek}</div>
            <div className="text-xs text-muted-foreground">{t('riskFlagTrends.raisedThisWeek')}</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-success/10">
            <div className="flex items-center justify-center gap-1">
              <CheckCircle className="h-3 w-3 text-success" />
            </div>
            <div className="text-xl font-bold text-success">{resolutionRate.toFixed(0)}%</div>
            <div className="text-xs text-muted-foreground">{t('riskFlagTrends.handled')}</div>
          </div>
        </div>

        <ChartContainer config={chartConfig} className="h-[140px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <XAxis 
                dataKey="label" 
                tick={{ fontSize: 9 }}
                tickLine={false}
                axisLine={false}
                interval={2}
              />
              <YAxis 
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                width={20}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="count"
                stroke="hsl(var(--destructive))"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
