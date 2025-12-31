import { Sparkles, Sun, Clock, Moon, Zap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface ModuleContentProps {
  /** "What's happening" - educational explanation */
  whatsHappening: string;
  /** "What this means for you" - personal translation */
  whatThisMeans: string;
  /** Today's small action - MVA */
  todaysAction: string;
  /** Low energy alternative */
  lowEnergyOption?: string;
  /** Time anchor for the action */
  timeAnchor?: string;
  /** Is user in low capacity mode */
  isLowCapacity?: boolean;
  /** Full exercise text (shown if not low capacity) */
  fullExercise?: string;
}

const timeAnchorIcons: Record<string, typeof Sun> = {
  morning: Sun,
  midday: Clock,
  evening: Moon,
  anytime: Zap,
};

const timeAnchorLabels: Record<string, string> = {
  morning: 'Morning',
  midday: 'Midday',
  evening: 'Evening',
  anytime: 'Anytime',
};

export function ModuleContent({
  whatsHappening,
  whatThisMeans,
  todaysAction,
  lowEnergyOption,
  timeAnchor = 'anytime',
  isLowCapacity = false,
  fullExercise,
}: ModuleContentProps) {
  const TimeIcon = timeAnchorIcons[timeAnchor] || Zap;
  const actionToShow = isLowCapacity && lowEnergyOption ? lowEnergyOption : todaysAction;

  return (
    <div className="space-y-6">
      {/* Section 1: What's happening */}
      <section className="space-y-2">
        <h3 className="text-sm font-semibold text-primary uppercase tracking-wide">
          What's happening
        </h3>
        <div className="prose prose-sm max-w-none">
          <p className="text-foreground leading-relaxed">{whatsHappening}</p>
        </div>
      </section>

      {/* Section 2: What this means for you */}
      <section className="space-y-2">
        <h3 className="text-sm font-semibold text-primary uppercase tracking-wide">
          What this means for you
        </h3>
        <Card className="bg-secondary/50 border-secondary">
          <CardContent className="py-4">
            <p className="text-foreground leading-relaxed italic">{whatThisMeans}</p>
          </CardContent>
        </Card>
      </section>

      {/* Low energy encouragement */}
      {isLowCapacity && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
          <p className="text-sm text-foreground italic">
            If today feels heavy, this still counts.
          </p>
        </div>
      )}

      {/* Section 3: What to do today */}
      <section className="space-y-2">
        <h3 className="text-sm font-semibold text-primary uppercase tracking-wide">
          What to do today
        </h3>
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-4 space-y-3">
            {/* Time anchor badge */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <TimeIcon className="h-3.5 w-3.5" />
              <span>Suggested time: {timeAnchorLabels[timeAnchor] || 'Anytime'}</span>
            </div>
            
            {/* Today's small action */}
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-foreground text-sm mb-1">Today's small action</p>
                <p className="text-sm text-foreground">{actionToShow}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Low energy option (always visible when available) */}
        {lowEnergyOption && !isLowCapacity && (
          <div className="p-3 bg-muted/50 border border-border rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">
              If today feels heavy, this still counts:
            </p>
            <p className="text-sm text-foreground">{lowEnergyOption}</p>
          </div>
        )}
      </section>

      {/* Full exercise (only if not low capacity and exists) */}
      {fullExercise && !isLowCapacity && (
        <section className="space-y-2">
          <Card className="bg-accent/30 border-accent">
            <CardContent className="py-4">
              <h4 className="font-semibold text-accent-foreground mb-2 text-sm">
                If you have more time
              </h4>
              <p className="text-sm text-accent-foreground">{fullExercise}</p>
            </CardContent>
          </Card>
        </section>
      )}

      {/* Supportive closing */}
      <p className="text-center text-sm text-muted-foreground pt-2">
        This is enough for now.
      </p>
    </div>
  );
}
