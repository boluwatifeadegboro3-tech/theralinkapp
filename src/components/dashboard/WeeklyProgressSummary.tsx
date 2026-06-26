import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FeatureInfo } from '@/components/ui/feature-info';
import { TrendingUp, TrendingDown, Minus, Calendar, CheckCircle2, BookOpen } from 'lucide-react';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string;
}

interface WeeklyProgressSummaryProps {
  checkIns: CheckIn[];
  previousWeekCheckIns: CheckIn[];
  modulesCompletedThisWeek: number;
  modulesCompletedLastWeek: number;
}

export function WeeklyProgressSummary({
  checkIns,
  previousWeekCheckIns,
  modulesCompletedThisWeek,
  modulesCompletedLastWeek,
}: WeeklyProgressSummaryProps) {
  const stats = useMemo(() => {
    // Current week stats
    const checkInCount = checkIns.length;
    const avgMood = checkIns.length > 0
      ? checkIns.reduce((sum, c) => sum + c.mood_int, 0) / checkIns.length
      : 0;
    const avgStress = checkIns.length > 0
      ? checkIns.reduce((sum, c) => sum + c.stress_int, 0) / checkIns.length
      : 0;

    // Previous week stats
    const prevCheckInCount = previousWeekCheckIns.length;
    const prevAvgMood = previousWeekCheckIns.length > 0
      ? previousWeekCheckIns.reduce((sum, c) => sum + c.mood_int, 0) / previousWeekCheckIns.length
      : 0;
    const prevAvgStress = previousWeekCheckIns.length > 0
      ? previousWeekCheckIns.reduce((sum, c) => sum + c.stress_int, 0) / previousWeekCheckIns.length
      : 0;

    // Calculate changes
    const moodChange = avgMood - prevAvgMood;
    const stressChange = avgStress - prevAvgStress;
    const checkInChange = checkInCount - prevCheckInCount;
    const moduleChange = modulesCompletedThisWeek - modulesCompletedLastWeek;

    return {
      checkInCount,
      avgMood: avgMood.toFixed(1),
      avgStress: avgStress.toFixed(1),
      moodChange,
      stressChange,
      checkInChange,
      moduleChange,
      modulesCompletedThisWeek,
    };
  }, [checkIns, previousWeekCheckIns, modulesCompletedThisWeek, modulesCompletedLastWeek]);

  // Generate activity heatmap for the last 7 days
  const activityDays = useMemo(() => {
    const days: { date: string; hasActivity: boolean; dayLabel: string }[] = [];
    const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const hasActivity = checkIns.some(c => 
        c.created_at.split('T')[0] === dateStr
      );
      
      days.push({
        date: dateStr,
        hasActivity,
        dayLabel: dayLabels[date.getDay()],
      });
    }
    
    return days;
  }, [checkIns]);

  const getTrendIcon = (change: number, isStress = false) => {
    // For stress, lower is better (so positive change is bad)
    const isPositive = isStress ? change < 0 : change > 0;
    const isNeutral = Math.abs(change) < 0.3;

    if (isNeutral) return <Minus className="h-3 w-3 text-muted-foreground" />;
    if (isPositive) return <TrendingUp className="h-3 w-3 text-success" />;
    return <TrendingDown className="h-3 w-3 text-destructive" />;
  };

  const getMessage = () => {
    if (stats.checkInCount >= 5 && parseFloat(stats.avgMood) >= 6) {
      return "Great week! You're showing up and making progress.";
    }
    if (stats.moodChange > 0.5) {
      return "Your mood is trending upward. Keep it going!";
    }
    if (stats.checkInCount >= 5) {
      return "Consistent check ins this week. That matters.";
    }
    if (stats.modulesCompletedThisWeek > 0) {
      return "You completed modules this week. Progress!";
    }
    return "Every check in counts. You're building awareness.";
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Calendar className="h-4 w-4 text-primary" />
          Your Week at a Glance
          <FeatureInfo info="A snapshot of your week: mood averages, stress levels, and modules completed compared to last week." />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Activity Heatmap */}
        <div className="flex items-center justify-between gap-1">
          {activityDays.map((day, i) => (
            <div key={day.date} className="flex flex-col items-center gap-1">
              <span className="text-[10px] text-muted-foreground">{day.dayLabel}</span>
              <div 
                className={`w-6 h-6 rounded-md transition-colors ${
                  day.hasActivity 
                    ? 'bg-primary' 
                    : 'bg-muted/50 border border-border'
                }`}
              />
            </div>
          ))}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-muted/30">
            <div className="flex items-center gap-1 mb-1">
              <CheckCircle2 className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Check-ins</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold">{stats.checkInCount}/7</span>
              {stats.checkInChange !== 0 && (
                <span className={`text-xs ${stats.checkInChange > 0 ? 'text-success' : 'text-muted-foreground'}`}>
                  {stats.checkInChange > 0 ? '+' : ''}{stats.checkInChange}
                </span>
              )}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-muted/30">
            <div className="flex items-center gap-1 mb-1">
              <BookOpen className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Modules</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold">{stats.modulesCompletedThisWeek}</span>
              {stats.moduleChange !== 0 && (
                <span className={`text-xs ${stats.moduleChange > 0 ? 'text-success' : 'text-muted-foreground'}`}>
                  {stats.moduleChange > 0 ? '+' : ''}{stats.moduleChange}
                </span>
              )}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-muted/30">
            <div className="flex items-center gap-1 mb-1">
              <span className="text-xs text-muted-foreground">Avg Mood</span>
              {getTrendIcon(stats.moodChange)}
            </div>
            <span className="text-lg font-semibold">{stats.avgMood}</span>
          </div>

          <div className="p-3 rounded-lg bg-muted/30">
            <div className="flex items-center gap-1 mb-1">
              <span className="text-xs text-muted-foreground">Avg Stress</span>
              {getTrendIcon(stats.stressChange, true)}
            </div>
            <span className="text-lg font-semibold">{stats.avgStress}</span>
          </div>
        </div>

        {/* Encouraging Message */}
        <p className="text-xs text-muted-foreground text-center pt-1">
          {getMessage()}
        </p>
      </CardContent>
    </Card>
  );
}
