import { useMemo } from 'react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { AreaChart, Area, XAxis, YAxis } from 'recharts';
import { format } from '@/lib/dateFormat';
import type { DailyMetric } from '@/hooks/useAdminAnalytics';
import { useTranslation } from 'react-i18next';

interface UserGrowthChartProps {
  data: DailyMetric[];
  totalUsers: number;
}

export function UserGrowthChart({ data, totalUsers }: UserGrowthChartProps) {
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

  return (
    <div className="rounded-[22px] border border-card-border bg-card px-5 py-6 sm:px-7">
      <p className="font-display text-[40px] leading-none tabular-nums text-foreground">{totalUsers.toLocaleString()}</p>
      <p className="mt-2 text-[16px] text-muted-foreground">{t('userGrowthChart.totalPeople')}</p>
      <h2 className="mb-3 mt-7 font-sans text-[16px] font-semibold text-foreground">{t('userGrowthChart.title')}</h2>
      <ChartContainer config={chartConfig} className="aspect-auto w-full h-[200px]">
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
            allowDecimals={false}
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
      </ChartContainer>
    </div>
  );
}
