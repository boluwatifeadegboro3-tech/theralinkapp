import { Sparkles, Sun, Clock, Moon, Zap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface ModuleContentProps {
  /** "Why this happens" - educational explanation */
  whyThisHappens: string;
  /** Today's action - MVA */
  todaysAction: string;
  /** Low energy alternative - always shown when available */
  lowEnergyOption?: string;
  /** Time anchor for the action */
  timeAnchor?: string;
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
  whyThisHappens,
  todaysAction,
  lowEnergyOption,
  timeAnchor = 'anytime',
}: ModuleContentProps) {
  const TimeIcon = timeAnchorIcons[timeAnchor] || Zap;

  return (
    <div className="space-y-6">
      {/* Section 1: Why this happens (Education) */}
      <section className="space-y-2">
        <h3 className="text-sm font-semibold text-primary uppercase tracking-wide">
          Why this happens
        </h3>
        <div className="prose prose-sm max-w-none">
          <p className="text-foreground leading-relaxed">{whyThisHappens}</p>
        </div>
      </section>

      {/* Section 2: What to do (Solution) */}
      <section className="space-y-2">
        <h3 className="text-sm font-semibold text-primary uppercase tracking-wide">
          What to do
        </h3>
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-4 space-y-4">
            {/* Time anchor badge */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <TimeIcon className="h-3.5 w-3.5" />
              <span>Suggested time: {timeAnchorLabels[timeAnchor] || 'Anytime'}</span>
            </div>
            
            {/* Today's action */}
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-foreground text-sm mb-1">Today's action</p>
                <p className="text-sm text-foreground">{todaysAction}</p>
              </div>
            </div>

            {/* Low energy option - always visible when available */}
            {lowEnergyOption && (
              <div className="p-3 bg-muted/50 border border-border rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">
                  If today feels heavy, this still counts:
                </p>
                <p className="text-sm text-foreground">{lowEnergyOption}</p>
              </div>
            )}

            {/* How this helps */}
            <div className="pt-2 border-t border-primary/10">
              <p className="text-xs text-muted-foreground italic">
                Each time you practice this, you're building a pattern your mind can rely on.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Supportive closing */}
      <p className="text-center text-sm text-muted-foreground pt-2">
        This is enough for now.
      </p>
    </div>
  );
}
