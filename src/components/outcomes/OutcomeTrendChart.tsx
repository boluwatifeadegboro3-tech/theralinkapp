import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useOutcomeTracking, METRIC_DEFINITIONS } from '@/hooks/useOutcomeTracking';
import { format, parseISO } from 'date-fns';

interface OutcomeTrendChartProps {
  metricType: string;
  title?: string;
  className?: string;
}

export function OutcomeTrendChart({ 
  metricType, 
  title,
  className 
}: OutcomeTrendChartProps) {
  const { getMetricTrend } = useOutcomeTracking();
  
  const data = useMemo(() => {
    return getMetricTrend(metricType).map(point => ({
      ...point,
      weekLabel: point.week ? format(parseISO(point.week), 'MMM d') : ''
    }));
  }, [getMetricTrend, metricType]);

  // Find metric definition
  const metricDef = useMemo(() => {
    for (const category of Object.values(METRIC_DEFINITIONS)) {
      const found = category.find(m => m.type === metricType);
      if (found) return found;
    }
    return null;
  }, [metricType]);

  if (data.length === 0 || data.every(d => d.value === null)) {
    return (
      <Card className={className}>
        <CardContent className="p-4 text-center text-muted-foreground text-sm">
          No data yet. Complete a weekly check in to see trends.
        </CardContent>
      </Card>
    );
  }

  const validData = data.filter(d => d.value !== null);
  const average = validData.length 
    ? Math.round(validData.reduce((sum, d) => sum + (d.value ?? 0), 0) / validData.length)
    : 0;

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center justify-between">
          <span>{title || metricDef?.label || metricType}</span>
          <span className="text-xs text-muted-foreground font-normal">
            avg: {average}{metricDef?.unit ? ` ${metricDef.unit}` : ''}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
              <XAxis 
                dataKey="weekLabel" 
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                domain={metricDef ? [metricDef.min, metricDef.max] : ['auto', 'auto']}
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                width={30}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const data = payload[0].payload;
                  return (
                    <div className="bg-popover border border-border rounded-lg px-3 py-2 text-sm shadow-lg">
                      <p className="font-medium">{data.weekLabel}</p>
                      <p className="text-muted-foreground">
                        {data.value}{metricDef?.unit ? ` ${metricDef.unit}` : ''}
                      </p>
                    </div>
                  );
                }}
              />
              <ReferenceLine 
                y={average} 
                stroke="hsl(var(--muted-foreground))" 
                strokeDasharray="3 3"
                strokeOpacity={0.5}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0, r: 3 }}
                activeDot={{ r: 5 }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
