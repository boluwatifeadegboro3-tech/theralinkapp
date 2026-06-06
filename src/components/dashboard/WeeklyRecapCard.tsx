import { useAuth } from '@/contexts/AuthContext';
import { useWeeklyRecap } from '@/hooks/useWeeklyRecap';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, TrendingUp, TrendingDown, Minus, X } from 'lucide-react';

export function WeeklyRecapCard() {
  const { user } = useAuth();
  const { recap, loading, dismiss } = useWeeklyRecap(user?.id);

  if (loading || !recap) return null;

  // Only surface within first 3 days of the week (Mon–Wed feels timely)
  const ageDays = (Date.now() - new Date(recap.created_at).getTime()) / (1000 * 60 * 60 * 24);
  if (ageDays > 4) return null;

  const p = recap.payload || {};
  const TrendIcon =
    p.mood_trend === 'up' ? TrendingUp : p.mood_trend === 'down' ? TrendingDown : Minus;

  return (
    <Card className="relative overflow-hidden border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background p-5">
      <button
        onClick={dismiss}
        aria-label="Dismiss recap"
        className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
          Your week between sessions
        </span>
      </div>

      <h3 className="font-display text-lg text-foreground mb-3">
        Here's what your last seven days looked like.
      </h3>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="rounded-lg bg-card/50 border border-card-border p-3">
          <div className="text-xs text-muted-foreground">Check-ins</div>
          <div className="font-display text-xl text-foreground">{p.check_in_count ?? 0}</div>
        </div>
        <div className="rounded-lg bg-card/50 border border-card-border p-3">
          <div className="text-xs text-muted-foreground">Avg mood</div>
          <div className="font-display text-xl text-foreground flex items-center gap-1">
            {p.mood_avg ? p.mood_avg.toFixed(1) : '—'}
            <TrendIcon className="h-4 w-4 text-primary" />
          </div>
        </div>
        <div className="rounded-lg bg-card/50 border border-card-border p-3">
          <div className="text-xs text-muted-foreground">Skills</div>
          <div className="font-display text-xl text-foreground">{p.skills_practiced ?? 0}</div>
        </div>
      </div>

      {p.insight && (
        <p className="text-sm text-foreground/80 leading-relaxed mb-3 italic">
          "{p.insight}"
        </p>
      )}

      {p.top_theme && (
        <p className="text-xs text-muted-foreground">
          Most common theme: <span className="text-foreground font-medium">{p.top_theme}</span>
        </p>
      )}

      <div className="mt-4 flex gap-2">
        <Button size="sm" variant="default" asChild>
          <a href="/reflections">Open my reflections</a>
        </Button>
        <Button size="sm" variant="ghost" onClick={dismiss}>
          Got it
        </Button>
      </div>
    </Card>
  );
}
