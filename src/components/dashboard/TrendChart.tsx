import { memo, useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string;
  reflection_text?: string | null;
}

interface TrendChartProps {
  checkIns: CheckIn[];
  previousWeekCheckIns?: CheckIn[];
}

interface DayData {
  day: string;
  fullDate: string;
  mood: number | null;
  stress: number | null;
  reflection?: string | null;
}

export const TrendChart = memo(function TrendChart({ checkIns, previousWeekCheckIns = [] }: TrendChartProps) {
  const [selectedDay, setSelectedDay] = useState<DayData | null>(null);

  // Process check-ins into chart data
  const chartData = useMemo(() => {
    const last7Days: DayData[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();

      const dayCheckIn = checkIns.find(
        (c) => new Date(c.created_at).toDateString() === dateStr
      );

      last7Days.push({
        day: format(date, 'EEE'),
        fullDate: format(date, 'MMM d'),
        mood: dayCheckIn?.mood_int ?? null,
        stress: dayCheckIn?.stress_int ?? null,
        reflection: dayCheckIn?.reflection_text,
      });
    }

    return last7Days;
  }, [checkIns]);

  // Calculate averages
  const currentAvg = useMemo(() => {
    const validMoods = checkIns.filter((c) => c.mood_int);
    const validStress = checkIns.filter((c) => c.stress_int);
    return {
      mood: validMoods.length > 0
        ? validMoods.reduce((acc, c) => acc + c.mood_int, 0) / validMoods.length
        : 0,
      stress: validStress.length > 0
        ? validStress.reduce((acc, c) => acc + c.stress_int, 0) / validStress.length
        : 0,
    };
  }, [checkIns]);

  const previousAvg = useMemo(() => {
    const validMoods = previousWeekCheckIns.filter((c) => c.mood_int);
    return validMoods.length > 0
      ? validMoods.reduce((acc, c) => acc + c.mood_int, 0) / validMoods.length
      : null;
  }, [previousWeekCheckIns]);

  // Week-over-week comparison
  const moodTrend = useMemo(() => {
    if (previousAvg === null || currentAvg.mood === 0) return null;
    const diff = currentAvg.mood - previousAvg;
    if (diff > 0.5) return 'up';
    if (diff < -0.5) return 'down';
    return 'stable';
  }, [currentAvg.mood, previousAvg]);

  // Pattern detection
  const pattern = useMemo(() => {
    // Check for day-of-week patterns
    const dayMoods: Record<string, number[]> = {};
    checkIns.forEach((c) => {
      const day = format(new Date(c.created_at), 'EEEE');
      if (!dayMoods[day]) dayMoods[day] = [];
      dayMoods[day].push(c.mood_int);
    });

    // Find consistently low days
    let lowestDay = null;
    let lowestAvg = 10;
    Object.entries(dayMoods).forEach(([day, moods]) => {
      if (moods.length >= 1) {
        const avg = moods.reduce((a, b) => a + b, 0) / moods.length;
        if (avg < lowestAvg && avg < 5) {
          lowestAvg = avg;
          lowestDay = day;
        }
      }
    });

    return lowestDay ? `Your mood tends to be lower on ${lowestDay}s` : null;
  }, [checkIns]);

  if (checkIns.length === 0) {
    return (
      <div className="p-6 rounded-2xl bg-card border border-border/50 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">
          <div className="relative w-16 h-20 mx-auto sm:mx-0">
            <div className="absolute inset-0 rounded-t-full rounded-b-2xl bg-gradient-to-b from-primary/15 to-primary/5 border border-primary/15" />
            <div className="relative flex items-center justify-center h-full pt-1">
              <TrendingUp className="w-8 h-8 text-primary" />
            </div>
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-semibold text-foreground">7-Day Trend</h3>
            <p className="text-sm text-muted-foreground">Your mood and stress over time</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground text-center">
          Complete your first check-in to see trends.
        </p>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as DayData;
      return (
        <div className="bg-popover border border-border rounded-lg shadow-lg p-3 text-sm">
          <p className="font-medium text-foreground mb-1">{data.fullDate}</p>
          {data.mood !== null && (
            <p className="text-primary">Mood: {data.mood}/10</p>
          )}
          {data.stress !== null && (
            <p className="text-destructive/70">Stress: {data.stress}/10</p>
          )}
          {data.reflection && (
            <p className="text-muted-foreground text-xs mt-1 max-w-[200px] truncate">
              "{data.reflection}"
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 rounded-2xl bg-card border border-border/50 shadow-sm">
      {/* Visual Header */}
      <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">
        <div className="relative w-16 h-20 mx-auto sm:mx-0 shrink-0">
          <div className="absolute inset-0 rounded-t-full rounded-b-2xl bg-gradient-to-b from-primary/15 to-primary/5 border border-primary/15" />
          <div className="relative flex items-center justify-center h-full pt-1">
            <TrendingUp className="w-8 h-8 text-primary" />
          </div>
        </div>
        <div className="flex-1 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <h3 className="text-lg font-semibold text-foreground">7-Day Trend</h3>
            {moodTrend && (
              <div
                className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                  moodTrend === 'up'
                    ? 'bg-success/10 text-success'
                    : moodTrend === 'down'
                    ? 'bg-destructive/10 text-destructive'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {moodTrend === 'up' && <TrendingUp className="h-3 w-3" />}
                {moodTrend === 'down' && <TrendingDown className="h-3 w-3" />}
                {moodTrend === 'stable' && <Minus className="h-3 w-3" />}
                {moodTrend === 'up' ? 'Improving' : moodTrend === 'down' ? 'Declining' : 'Stable'}
              </div>
            )}
          </div>
          <p className="text-sm text-muted-foreground">Your mood and stress over time</p>
        </div>
      </div>

      {/* Chart content */}
      <div>
        {/* Chart */}
        <div className="h-[160px] mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="stressGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
              <XAxis
                dataKey="day"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                axisLine={{ stroke: 'hsl(var(--border))' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 10]}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="mood"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#moodGradient)"
                connectNulls
              />
              <Area
                type="monotone"
                dataKey="stress"
                stroke="hsl(var(--destructive))"
                strokeWidth={2}
                strokeDasharray="4 4"
                fill="url(#stressGradient)"
                connectNulls
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-3 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-primary rounded" />
            <span className="text-muted-foreground">Mood</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-destructive/70 rounded" style={{ borderStyle: 'dashed' }} />
            <span className="text-muted-foreground">Stress</span>
          </div>
        </div>

        {/* Averages */}
        <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-border">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">{currentAvg.mood.toFixed(1)}</p>
            <p className="text-xs text-muted-foreground">Avg Mood</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-destructive/70">{currentAvg.stress.toFixed(1)}</p>
            <p className="text-xs text-muted-foreground">Avg Stress</p>
          </div>
        </div>

        {/* Pattern insight */}
        {pattern && (
          <div className="mt-4 p-3 bg-muted/50 rounded-lg flex items-start gap-2">
            <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">{pattern}</p>
          </div>
        )}
      </div>
    </div>
  );
});
