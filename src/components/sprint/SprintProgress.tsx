import * as React from 'react';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface SprintProgressProps {
  completedDays: Set<number>;
  currentDay: number;
  total?: number;
}

export const SprintProgress = React.forwardRef<HTMLDivElement, SprintProgressProps>(
  function SprintProgress({ completedDays, currentDay, total = 7 }, ref) {
  return (
    <div ref={ref} className="flex items-center gap-2">
      {Array.from({ length: total }, (_, i) => {
        const day = i + 1;
        const isCompleted = completedDays.has(day);
        const isCurrent = day === currentDay && !isCompleted;

        return (
          <div
            key={day}
            className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all',
              isCompleted && 'bg-primary text-primary-foreground',
              isCurrent && 'bg-primary/20 text-primary ring-2 ring-primary ring-offset-2 ring-offset-background',
              !isCompleted && !isCurrent && 'bg-muted text-muted-foreground'
            )}
          >
            {isCompleted ? <Check className="h-4 w-4" /> : day}
          </div>
        );
      })}
    </div>
  );
  }
);
