import { useAuth } from '@/lib/auth';
import { useSessionContinuity } from '@/hooks/useSessionContinuity';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, X } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function SessionContinuityCard() {
  const { user } = useAuth();
  const { data, loading, dismiss } = useSessionContinuity(user?.id);

  if (loading || !data) return null;

  const whenLabel = formatDistanceToNow(new Date(data.scheduledFor), { addSuffix: true });
  const moodLabel = data.moodAvg7d !== null ? data.moodAvg7d.toFixed(1) : '.';
  const therapistRef = data.therapistName ? data.therapistName : 'your therapist';

  return (
    <Card className="relative overflow-hidden border-primary/25 bg-primary/5 p-4">
      <button
        onClick={dismiss}
        aria-label="Dismiss"
        className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-center gap-2 mb-1">
        <Calendar className="h-4 w-4 text-primary" />
        <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
          Session {whenLabel}
        </span>
      </div>

      <h3 className="font-display text-base text-foreground mb-2">
        A quick read before you meet {therapistRef}
      </h3>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="rounded-lg bg-card/60 border border-card-border p-2.5">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Check-ins</div>
          <div className="font-display text-lg text-foreground">{data.checkInCount7d}</div>
        </div>
        <div className="rounded-lg bg-card/60 border border-card-border p-2.5">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Avg mood</div>
          <div className="font-display text-lg text-foreground">{moodLabel}</div>
        </div>
        <div className="rounded-lg bg-card/60 border border-card-border p-2.5">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Done</div>
          <div className="font-display text-lg text-foreground">{data.completedSuggestions}</div>
        </div>
      </div>

      {data.topTag && (
        <p className="text-xs text-muted-foreground mb-3">
          Recurring this week: <span className="text-foreground font-medium">{data.topTag.replace(/_/g, ' ')}</span>
        </p>
      )}

      <div className="flex gap-2">
        <Button size="sm" asChild>
          <a href="/reflections">Open my reflections</a>
        </Button>
        <Button size="sm" variant="ghost" onClick={dismiss}>
          Got it
        </Button>
      </div>
    </Card>
  );
}
