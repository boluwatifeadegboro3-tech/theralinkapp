import { memo, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { TrendingUp, TrendingDown, Minus, Info, Calendar, Activity, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FeatureInfo } from '@/components/ui/feature-info';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string;
  reflection_text?: string | null;
  feeling_tags?: string[] | null;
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
  feelingTags?: string[] | null;
  prevMood?: number | null;
}

interface Pattern {
  type: 'day_of_week' | 'correlation' | 'trend' | 'consistency' | 'feeling';
  message: string;
  priority: 'high' | 'medium' | 'low';
}

// Calculate Pearson correlation coefficient
function calculateCorrelation(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length < 3) return 0;
  
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
  const sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0);
  const sumY2 = y.reduce((acc, yi) => acc + yi * yi, 0);
  
  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  
  return denominator === 0 ? 0 : numerator / denominator;
}

export const TrendChart = memo(function TrendChart({ checkIns, previousWeekCheckIns = [] }: TrendChartProps) {
  const { t } = useTranslation('dashboard');
  const [showAllPatterns, setShowAllPatterns] = useState(false);

  // Process check-ins into chart data with previous week comparison
  const chartData = useMemo(() => {
    const last7Days: DayData[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();

      // Current week data
      const dayCheckIn = checkIns.find(
        (c) => new Date(c.created_at).toDateString() === dateStr
      );

      // Previous week data (7 days before)
      const prevDate = new Date(date);
      prevDate.setDate(prevDate.getDate() - 7);
      const prevDateStr = prevDate.toDateString();
      const prevDayCheckIn = previousWeekCheckIns.find(
        (c) => new Date(c.created_at).toDateString() === prevDateStr
      );

      last7Days.push({
        day: format(date, 'EEE'),
        fullDate: format(date, 'MMM d'),
        mood: dayCheckIn?.mood_int ?? null,
        stress: dayCheckIn?.stress_int ?? null,
        reflection: dayCheckIn?.reflection_text,
        feelingTags: dayCheckIn?.feeling_tags,
        prevMood: prevDayCheckIn?.mood_int ?? null,
      });
    }

    return last7Days;
  }, [checkIns, previousWeekCheckIns]);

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

  // Enhanced pattern detection
  const patterns = useMemo(() => {
    const detected: Pattern[] = [];
    
    if (checkIns.length < 3) return detected;

    // 1. Day-of-week patterns
    const dayMoods: Record<string, number[]> = {};
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    checkIns.forEach((c) => {
      const day = format(new Date(c.created_at), 'EEEE');
      if (!dayMoods[day]) dayMoods[day] = [];
      dayMoods[day].push(c.mood_int);
    });

    let lowestDay: string | null = null;
    let lowestAvg = 10;
    let highestDay: string | null = null;
    let highestAvg = 0;

    Object.entries(dayMoods).forEach(([day, moods]) => {
      if (moods.length >= 1) {
        const avg = moods.reduce((a, b) => a + b, 0) / moods.length;
        if (avg < lowestAvg && avg < 5) {
          lowestAvg = avg;
          lowestDay = day;
        }
        if (avg > highestAvg && avg > 6) {
          highestAvg = avg;
          highestDay = day;
        }
      }
    });

    if (lowestDay) {
      detected.push({
        type: 'day_of_week',
        message: `Your mood tends to be lower on ${lowestDay}s`,
        priority: 'medium',
      });
    }
    if (highestDay && highestDay !== lowestDay) {
      detected.push({
        type: 'day_of_week',
        message: `${highestDay}s are usually your best days`,
        priority: 'low',
      });
    }

    // 2. Stress-mood correlation
    const moods = checkIns.map(c => c.mood_int);
    const stress = checkIns.map(c => c.stress_int);
    const correlation = calculateCorrelation(moods, stress);

    if (correlation < -0.5) {
      detected.push({
        type: 'correlation',
        message: 'When your stress rises, your mood tends to drop—stress management may help',
        priority: 'high',
      });
    } else if (correlation > 0.3) {
      detected.push({
        type: 'correlation',
        message: 'Interesting: your mood and stress often move together',
        priority: 'low',
      });
    }

    // 3. Recent trend detection
    const recentMoods = checkIns.slice(0, 4).map(c => c.mood_int);
    if (recentMoods.length >= 3) {
      const isImproving = recentMoods.every((m, i) => i === 0 || m >= recentMoods[i - 1] - 0.5);
      const isDeclining = recentMoods.every((m, i) => i === 0 || m <= recentMoods[i - 1] + 0.5);
      
      if (isImproving && recentMoods[0] > recentMoods[recentMoods.length - 1]) {
        detected.push({
          type: 'trend',
          message: 'Things have been getting better—keep it up!',
          priority: 'low',
        });
      } else if (isDeclining && recentMoods[0] < recentMoods[recentMoods.length - 1]) {
        detected.push({
          type: 'trend',
          message: 'Your mood has dipped recently—this might be a good time for extra self-care',
          priority: 'high',
        });
      }
    }

    // 4. Consistency patterns
    const uniqueDays = new Set(checkIns.map(c => new Date(c.created_at).toDateString()));
    if (uniqueDays.size >= 5) {
      detected.push({
        type: 'consistency',
        message: `Great consistency! You've checked in ${uniqueDays.size} days this week`,
        priority: 'low',
      });
    }

    // 5. Feeling tag analysis
    const allTags: string[] = [];
    checkIns.forEach(c => {
      if (c.feeling_tags) allTags.push(...c.feeling_tags);
    });
    
    const tagCounts: Record<string, number> = {};
    allTags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });

    const topTags = Object.entries(tagCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 2);

    if (topTags.length > 0 && topTags[0][1] >= 2) {
      const anxiousTags = ['anxious', 'worried', 'stressed', 'overwhelmed'];
      if (anxiousTags.includes(topTags[0][0].toLowerCase())) {
        detected.push({
          type: 'feeling',
          message: `"${topTags[0][0]}" comes up often—grounding exercises might help`,
          priority: 'medium',
        });
      } else {
        detected.push({
          type: 'feeling',
          message: `You've been feeling "${topTags[0][0]}" frequently this week`,
          priority: 'low',
        });
      }
    }

    // Sort by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    detected.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    return detected;
  }, [checkIns]);

  // Feeling tag frequency for mini visualization
  const topFeelings = useMemo(() => {
    const allTags: string[] = [];
    checkIns.forEach(c => {
      if (c.feeling_tags) allTags.push(...c.feeling_tags);
    });
    
    const tagCounts: Record<string, number> = {};
    allTags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });

    return Object.entries(tagCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([tag, count]) => ({ tag, count }));
  }, [checkIns]);

  if (checkIns.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            7-Day Trend
          </CardTitle>
          <CardDescription>Your mood and stress over time</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Complete your first check-in to see trends.
          </p>
        </CardContent>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as DayData;
      return (
        <div className="bg-popover border border-border rounded-lg shadow-lg p-3 text-sm max-w-[220px]">
          <p className="font-medium text-foreground mb-1">{data.fullDate}</p>
          {data.mood !== null && (
            <p className="text-primary">Mood: {data.mood}/10</p>
          )}
          {data.stress !== null && (
            <p className="text-destructive/70">Stress: {data.stress}/10</p>
          )}
          {data.prevMood !== null && (
            <p className="text-muted-foreground text-xs mt-1">
              Last week: {data.prevMood}/10
            </p>
          )}
          {data.feelingTags && data.feelingTags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {data.feelingTags.slice(0, 3).map(tag => (
                <Badge key={tag} variant="secondary" className="text-xs px-1.5 py-0">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
          {data.reflection && (
            <p className="text-muted-foreground text-xs mt-2 line-clamp-2 italic">
              "{data.reflection}"
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  const visiblePatterns = showAllPatterns ? patterns : patterns.slice(0, 1);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              7-Day Trend
              <FeatureInfo info={t('featureInfo.trends')} />
            </CardTitle>
            <CardDescription>Your mood and stress over time</CardDescription>
          </div>
          {moodTrend && (
            <div
              className={cn(
                'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
                moodTrend === 'up' && 'bg-success/10 text-success',
                moodTrend === 'down' && 'bg-destructive/10 text-destructive',
                moodTrend === 'stable' && 'bg-muted text-muted-foreground'
              )}
            >
              {moodTrend === 'up' && <TrendingUp className="h-3 w-3" />}
              {moodTrend === 'down' && <TrendingDown className="h-3 w-3" />}
              {moodTrend === 'stable' && <Minus className="h-3 w-3" />}
              {moodTrend === 'up' ? 'Improving' : moodTrend === 'down' ? 'Declining' : 'Stable'}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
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
              {/* Previous week ghost line */}
              <Area
                type="monotone"
                dataKey="prevMood"
                stroke="hsl(var(--muted-foreground))"
                strokeWidth={1}
                strokeDasharray="2 2"
                fill="none"
                connectNulls
                opacity={0.4}
              />
              {/* Average mood reference line */}
              <ReferenceLine
                y={currentAvg.mood}
                stroke="hsl(var(--primary))"
                strokeDasharray="3 3"
                opacity={0.3}
              />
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
          {previousWeekCheckIns.length > 0 && (
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-muted-foreground/40 rounded" style={{ borderStyle: 'dashed' }} />
              <span className="text-muted-foreground">Last week</span>
            </div>
          )}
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

        {/* Top feelings mini visualization */}
        {topFeelings.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
              <Activity className="h-3 w-3" />
              Common feelings this week
            </p>
            <div className="flex flex-wrap gap-1.5">
              {topFeelings.map(({ tag, count }) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag} ({count})
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Pattern insights */}
        {patterns.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border space-y-2">
            {visiblePatterns.map((pattern, i) => (
              <div 
                key={i}
                className={cn(
                  'p-3 rounded-lg flex items-start gap-2',
                  pattern.priority === 'high' && 'bg-destructive/5',
                  pattern.priority === 'medium' && 'bg-primary/5',
                  pattern.priority === 'low' && 'bg-muted/50'
                )}
              >
                {pattern.priority === 'high' ? (
                  <Info className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                ) : (
                  <Lightbulb className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                )}
                <p className="text-xs text-muted-foreground">{pattern.message}</p>
              </div>
            ))}
            
            {patterns.length > 1 && (
              <button
                onClick={() => setShowAllPatterns(!showAllPatterns)}
                className="w-full flex items-center justify-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
              >
                {showAllPatterns ? (
                  <>
                    Show less <ChevronUp className="h-3 w-3" />
                  </>
                ) : (
                  <>
                    +{patterns.length - 1} more insights <ChevronDown className="h-3 w-3" />
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
});
