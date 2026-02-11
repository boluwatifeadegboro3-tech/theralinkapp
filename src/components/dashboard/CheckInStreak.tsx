import { Flame, Sparkles } from 'lucide-react';
import { calculateStreak, getStreakMilestone } from '@/lib/streakUtils';
import { useMemo } from 'react';

interface CheckInStreakProps {
  checkIns: { created_at: string }[];
}

export function CheckInStreak({ checkIns }: CheckInStreakProps) {
  const streak = useMemo(() => calculateStreak(checkIns), [checkIns]);
  const milestone = useMemo(() => getStreakMilestone(streak), [streak]);

  if (streak === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <Flame className="h-3.5 w-3.5" />
        Start your streak today
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
      <Flame className="h-3.5 w-3.5 text-orange-500" />
      {streak}-day streak
      {milestone && <Sparkles className="h-3 w-3 text-yellow-500" />}
    </span>
  );
}
