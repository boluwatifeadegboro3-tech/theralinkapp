import { useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus, BarChart2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface CheckIn {
  mood_int: number;
  stress_int: number;
  created_at: string;
}

interface WeeklySummaryCardProps {
  checkIns: CheckIn[];
  previousWeekCheckIns: CheckIn[];
}

function Pill({ label, value, unit, trend, vsText }: { label: string; value: string; unit?: string; trend?: 'up' | 'down' | 'flat' | null; vsText?: string }) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = label.includes('mood') || label.includes('Stimmung') || label.includes('humeur') || label.includes('ánimo') || label.includes('心情') || label.includes('مزاج')
    ? (trend === 'up' ? 'text-emerald-500' : trend === 'down' ? 'text-destructive' : 'text-muted-foreground')
    : (trend === 'down' ? 'text-emerald-500' : trend === 'up' ? 'text-destructive' : 'text-muted-foreground');

  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-2xl font-bold text-foreground tabular-nums">{value}<span className="text-sm font-normal text-muted-foreground">{unit}</span></span>
      {trend && (
        <span className={`inline-flex items-center gap-0.5 text-[10px] font-medium ${trendColor}`}>
          <TrendIcon className="h-3 w-3" />
          {vsText}
        </span>
      )}
    </div>
  );
}

export function WeeklySummaryCard({ checkIns, previousWeekCheckIns }: WeeklySummaryCardProps) {
  const { t, i18n } = useTranslation('dashboard');

  const stats = useMemo(() => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const thisWeek = checkIns.filter(c => new Date(c.created_at) >= sevenDaysAgo);

    if (thisWeek.length === 0) return null;

    const avgMood = thisWeek.reduce((a, c) => a + c.mood_int, 0) / thisWeek.length;
    const avgStress = thisWeek.reduce((a, c) => a + c.stress_int, 0) / thisWeek.length;

    let moodTrend: 'up' | 'down' | 'flat' | null = null;
    let stressTrend: 'up' | 'down' | 'flat' | null = null;

    if (previousWeekCheckIns.length > 0) {
      const prevAvgMood = previousWeekCheckIns.reduce((a, c) => a + c.mood_int, 0) / previousWeekCheckIns.length;
      const prevAvgStress = previousWeekCheckIns.reduce((a, c) => a + c.stress_int, 0) / previousWeekCheckIns.length;
      const moodDiff = avgMood - prevAvgMood;
      const stressDiff = avgStress - prevAvgStress;
      moodTrend = Math.abs(moodDiff) < 0.4 ? 'flat' : moodDiff > 0 ? 'up' : 'down';
      stressTrend = Math.abs(stressDiff) < 0.4 ? 'flat' : stressDiff > 0 ? 'up' : 'down';
    }

    const best = thisWeek.reduce((a, b) => a.mood_int > b.mood_int ? a : b);
    const bestDay = new Date(best.created_at).toLocaleDateString(i18n.language, { weekday: 'short' });

    return { avgMood, avgStress, checkInCount: thisWeek.length, bestDay, moodTrend, stressTrend };
  }, [checkIns, previousWeekCheckIns, i18n.language]);

  if (!stats) return null;

  return (
    <Card className="mb-6 border-border/60 bg-card/80">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <BarChart2 className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">{t('weekly.title')}</span>
          <span className="ml-auto text-xs text-muted-foreground">{t('weekly.checkIns', { count: stats.checkInCount })}</span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center divide-x divide-border/40">
          <Pill
            label={t('weekly.avgMood')}
            value={stats.avgMood.toFixed(1)}
            unit="/10"
            trend={stats.moodTrend}
            vsText={t('weekly.vsLastWeek')}
          />
          <Pill
            label={t('weekly.avgStress')}
            value={stats.avgStress.toFixed(1)}
            unit="/10"
            trend={stats.stressTrend}
            vsText={t('weekly.vsLastWeek')}
          />
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-xs text-muted-foreground">{t('weekly.bestDay')}</span>
            <span className="text-2xl font-bold text-foreground">{stats.bestDay}</span>
            <span className="text-[10px] text-muted-foreground">{t('weekly.highestMood')}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
