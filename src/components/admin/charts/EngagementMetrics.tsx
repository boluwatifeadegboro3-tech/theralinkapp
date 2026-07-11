import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { Activity, Users, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { format } from 'date-fns';
import type { DailyMetric } from '@/hooks/useAdminAnalytics';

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
  const chartData = useMemo(() => {
    // Show last 14 days for better visualization
    return dailyCheckIns.slice(-14).map(item => ({
      ...item,
      label: format(new Date(item.date), 'MMM d'),
    }));
  }, [dailyCheckIns]);

  const chartConfig = {
    count: {
      label: 'Check-ins',
      color: 'hsl(var(--secondary))',
    },
  };

  const TrendIcon = checkInGrowthPercent > 0 ? TrendingUp : checkInGrowthPercent < 0 ? TrendingDown : Minus;
  const trendColor = checkInGrowthPercent > 0 ? 'text-success' : checkInGrowthPercent < 0 ? 'text-destructive' : 'text-muted-foreground';

  const trendWord = checkInGrowthPercent > 0 ? 'up' : checkInGrowthPercent < 0 ? 'down' : 'flat';
  const insight = `${dailyActiveUsers} ${dailyActiveUsers === 1 ? 'person' : 'people'} used TheraLink today, ${weeklyActiveUsers} this week. Check-ins are ${trendWord} ${Math.abs(checkInGrowthPercent).toFixed(0)}% vs last week.`;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium">Who's using the app</CardTitle>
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
            <div className="text-xs text-muted-foreground">Active today</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div className="text-xl font-bold">{weeklyActiveUsers}</div>
            <div className="text-xs text-muted-foreground">Active this week</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="flex items-center justify-center gap-1 mb-1">
              <TrendIcon className={`h-4 w-4 ${trendColor}`} />
            </div>
            <div className={`text-xl font-bold ${trendColor}`}>
              {checkInGrowthPercent > 0 ? '+' : ''