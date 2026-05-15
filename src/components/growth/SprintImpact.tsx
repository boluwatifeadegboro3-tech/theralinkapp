import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Rocket, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SprintImpactProps {
  sprintStartedAt: string | null;
  sprintCompleted: boolean;
  sprintMoodDelta: number | null;
}

export function SprintImpact({ sprintStartedAt, sprintCompleted, sprintMoodDelta }: SprintImpactProps) {
  const navigate = useNavigate();

  if (!sprintStartedAt) {
    return (
      <Card className="border-dashed">
        <CardContent className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Rocket className="h-5 w-5 text-primary shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">7-Day Stability Sprint</p>
              <p className="text-xs text-muted-foreground">Start your reset to build momentum</p>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={() => (window.history.length>1?navigate(-1):navigate('/dashboard'))}>
            Start
          </Button>
        </CardContent>
      </Card>
    );
  }

  const DeltaIcon = sprintMoodDelta !== null && sprintMoodDelta > 0 ? TrendingUp
    : sprintMoodDelta !== null && sprintMoodDelta < 0 ? TrendingDown
    : Minus;

  const deltaColor = sprintMoodDelta !== null && sprintMoodDelta > 0
    ? 'text-success'
    : sprintMoodDelta !== null && sprintMoodDelta < 0
    ? 'text-destructive'
    : 'text-muted-foreground';

  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <Rocket className="h-5 w-5 text-primary shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">
            {sprintCompleted ? '7-Day Reset Complete' : '7-Day Reset In Progress'}
          </p>
          {sprintMoodDelta !== null ? (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <DeltaIcon className={`h-3 w-3 ${deltaColor}`} />
              <span>Mood {sprintMoodDelta > 0 ? 'improved' : sprintMoodDelta < 0 ? 'decreased' : 'unchanged'} by {Math.abs(sprintMoodDelta)} during sprint</span>
            </p>
          ) : (
            <p className="text-xs text-muted-foreground mt-0.5">Not enough data to compare yet</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
