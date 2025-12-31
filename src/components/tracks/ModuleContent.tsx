import { useState } from 'react';
import { Sparkles, Sun, Clock, Moon, Zap, ChevronDown, Lightbulb, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface ModuleContentProps {
  /** "Why this happens" - educational explanation */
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
  const [isLearnMoreOpen, setIsLearnMoreOpen] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [reflectionSubmitted, setReflectionSubmitted] = useState(false);

  const TimeIcon = timeAnchorIcons[timeAnchor] || Zap;
  const actionToShow = isLowCapacity && lowEnergyOption ? lowEnergyOption : todaysAction;

  const handleReflectionSubmit = () => {
    if (reflectionText.trim()) {
      setReflectionSubmitted(true);
      // Note: This is local state only - no database storage
    }
  };

  return (
    <div className="space-y-6">
      {/* ===== LAYER 1: UNDERSTANDING (Always Visible) ===== */}
      
      {/* Section 1: Why this happens */}
      <section className="space-y-2">
        <h3 className="text-sm font-semibold text-primary uppercase tracking-wide">
          Why this happens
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

      {/* ===== LAYER 2: OPTIONAL DEPTH (Collapsible) ===== */}
      {fullExercise && !isLowCapacity && (
        <Collapsible open={isLearnMoreOpen} onOpenChange={setIsLearnMoreOpen}>
          <CollapsibleTrigger asChild>
            <button className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors w-full justify-center py-2">
              <Lightbulb className="h-4 w-4" />
              <span>Learn more</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${isLearnMoreOpen ? 'rotate-180' : ''}`} />
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <Card className="bg-muted/30 border-muted mt-2">
              <CardContent className="py-4">
                <p className="text-sm text-foreground leading-relaxed">{fullExercise}</p>
              </CardContent>
            </Card>
          </CollapsibleContent>
        </Collapsible>
      )}

      {/* Low energy encouragement */}
      {isLowCapacity && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
          <p className="text-sm text-foreground italic">
            If today feels heavy, this still counts.
          </p>
        </div>
      )}

      {/* ===== LAYER 3: HOW TO DEAL WITH THIS (Always Visible) ===== */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-primary uppercase tracking-wide">
          How to deal with this
        </h3>
        
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-4 space-y-4">
            {/* Time anchor badge */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <TimeIcon className="h-3.5 w-3.5" />
              <span>Suggested time: {timeAnchorLabels[timeAnchor] || 'Anytime'}</span>
            </div>
            
            {/* What to do */}
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-foreground text-sm mb-1">What to do</p>
                <p className="text-sm text-foreground">{actionToShow}</p>
              </div>
            </div>

            {/* Low energy option (always visible when available) */}
            {lowEnergyOption && !isLowCapacity && (
              <div className="p-3 bg-muted/50 border border-border rounded-lg ml-8">
                <p className="text-xs text-muted-foreground mb-1">
                  If today feels heavy, this still counts:
                </p>
                <p className="text-sm text-foreground">{lowEnergyOption}</p>
              </div>
            )}

            {/* How this helps over time */}
            <div className="flex items-start gap-3 pt-3 border-t border-primary/10">
              <TrendingUp className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-foreground text-sm mb-1">How this helps over time</p>
                <p className="text-sm text-muted-foreground">
                  Each small step builds on the last. Over time, these actions help create new patterns 
                  that feel more natural and require less effort.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* ===== SELF-REFLECTION PROMPT ===== */}
      <section className="space-y-3 pt-2">
        {!reflectionSubmitted ? (
          <div className="p-4 bg-muted/30 border border-border rounded-lg">
            <p className="text-sm font-medium text-foreground mb-2">
              What did you notice about yourself?
            </p>
            <p className="text-xs text-muted-foreground mb-3">
              Optional — one sentence is enough
            </p>
            <Textarea
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              placeholder="I noticed that..."
              className="min-h-[60px] text-sm mb-3"
            />
            <div className="flex gap-2 justify-end">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setReflectionSubmitted(true)}
              >
                Skip
              </Button>
              <Button 
                variant="secondary" 
                size="sm"
                onClick={handleReflectionSubmit}
                disabled={!reflectionText.trim()}
              >
                Save
              </Button>
            </div>
          </div>
        ) : (
          reflectionText.trim() && (
            <div className="p-3 bg-success/10 border border-success/20 rounded-lg">
              <p className="text-sm text-foreground italic">"{reflectionText}"</p>
            </div>
          )
        )}
      </section>

      {/* Supportive closing */}
      <p className="text-center text-sm text-muted-foreground pt-2">
        This is enough for now.
      </p>
    </div>
  );
}
