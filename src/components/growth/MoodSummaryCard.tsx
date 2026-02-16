import { TrendingUp, TrendingDown, Minus, Calendar, Brain } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface MoodSummaryCardProps {
  averageMood: number | null;
  totalCheckIns: number;
  moodTrend: 'improving' | 'stable' | 'high_stress';
  days: number;
}

export function MoodSummaryCard({ averageMood, totalCheckIns, moodTrend, days }: MoodSummaryCardProps) {
  const trendConfig = {
    improving: { icon: TrendingUp, label: 'Improving', color: 'text-green-500' },
    stable: { icon: Minus, label: 'Stable', color: 'text-muted-foreground' },
    high_stress: { icon: TrendingDown, label: 'High Stress', color: 'text-destructive' },
  };

  const trend = trendConfig[moodTrend];
  const TrendIcon = trend.icon;

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
      <CardContent className="pt-5 pb-4 px-5">
        <p className="text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wide">
          {days}-Day Summary
        </p>
        <div className="grid grid-cols-3 gap-4">
          {/* Average Mood */}
          <div className="flex flex-col items-center text-center gap-1">
            <Brain className="h-4 w-4 text-primary mb-0.5" />
            <span className="text-2xl font-bold text-foreground">
              {averageMood !== null ? averageMood.toFixed(1) : '—'}
            </span>
            <span className="text-[11px] text-muted-foreground leading-tight">Avg Mood</span>
          </div>

          {/* Total Check-ins */}
          <div className="flex flex-col items-center text-center gap-1">
            <Calendar className="h-4 w-4 text-primary mb-0.5" />
            <span className="text-2xl font-bold text-foreground">{totalCheckIns}</span>
            <span className="text-[11px] text-muted-foreground leading-tight">Check-ins</span>
          </div>

          {/* Mood Trend */}
          <div className="flex flex-col items-center text-center gap-1">
            <TrendIcon className={`h-4 w-4 mb-0.5 ${trend.color}`} />
            <span className={`text-sm font-semibold ${trend.color}`}>{trend.label}</span>
            <span className="text-[11px] text-muted-foreground leading-tight">Trend</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
