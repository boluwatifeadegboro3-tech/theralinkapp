import { CheckCircle2, Calendar } from 'lucide-react';

interface ConsistencyNudgeProps {
  checkInCount: number;
  totalDays?: number;
}

export function ConsistencyNudge({ checkInCount, totalDays = 7 }: ConsistencyNudgeProps) {
  const percentage = Math.round((checkInCount / totalDays) * 100);

  // Only show if there's some consistency
  if (checkInCount === 0) return null;

  return (
    <div className="flex items-center gap-2 p-3 bg-success/10 rounded-lg">
      <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
      <p className="text-sm text-foreground">
        You've checked in <span className="font-semibold text-success">{checkInCount}</span> of the last {totalDays} days
        {percentage >= 70 && " — great consistency!"}
        {percentage >= 50 && percentage < 70 && " — you're building a habit!"}
      </p>
    </div>
  );
}
