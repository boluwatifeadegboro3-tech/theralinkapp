import { Link } from 'react-router-dom';
import { Sparkles, Sun, Moon, Clock, ArrowRight, Heart, Wind, Anchor, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { InlinePractice } from './InlinePractice';
import { useTodaysPractice } from '@/hooks/useTodaysPractice';

const reasonIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  stress: Wind,
  mood: Heart,
  time: Clock,
  familiarity: Zap,
  variety: Sparkles,
};

const reasonLabels: Record<string, string> = {
  stress: 'For stress relief',
  mood: 'For your mood',
  time: 'Perfect timing',
  familiarity: 'Building on practice',
  variety: 'Try something new',
};

export function TodaysPractice() {
  const { practice, loading } = useTodaysPractice();

  const getTimeIcon = () => {
    if (!practice?.timeAnchor) return <Clock className="h-3 w-3" />;
    if (practice.timeAnchor.toLowerCase().includes('morning')) return <Sun className="h-3 w-3" />;
    if (practice.timeAnchor.toLowerCase().includes('evening')) return <Moon className="h-3 w-3" />;
    return <Clock className="h-3 w-3" />;
  };

  if (loading) {
    return (
      <Card className="border-dashed">
        <CardContent className="p-5">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded w-1/3" />
            <div className="h-16 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!practice) {
    return null;
  }

  const ReasonIcon = practice.matchReason ? reasonIcons[practice.matchReason] : Sparkles;
  const reasonLabel = practice.matchReason ? reasonLabels[practice.matchReason] : 'Suggested practice';

  // If we have structured steps, show inline practice
  if (practice.exerciseSteps && practice.exerciseSteps.length >= 2) {
    return (
      <InlinePractice
        title="Today's Practice"
        description={practice.exercise}
        steps={practice.exerciseSteps}
        trackId={practice.trackId}
        moduleId={practice.moduleId}
        whyItWorks={practice.whyThisPractice}
      />
    );
  }

  // Fallback to link-based practice
  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-primary" />
          Today's Practice
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Why this practice badge */}
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="gap-1 text-xs">
              <ReasonIcon className="h-3 w-3" />
              {reasonLabel}
            </Badge>
            {practice.timeAnchor && (
              <Badge variant="outline" className="gap-1 text-xs">
                {getTimeIcon()}
                {practice.timeAnchor}
              </Badge>
            )}
          </div>

          {/* Practice content */}
          <div>
            <p className="text-sm text-foreground leading-relaxed mb-1">
              {practice.exercise}
            </p>
            {practice.whyThisPractice && (
              <p className="text-xs text-muted-foreground italic">
                {practice.whyThisPractice}
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-2">
              From: {practice.moduleTitle}
            </p>
          </div>

          {/* Action button */}
          <Button variant="soft" size="sm" className="w-full gap-2" asChild>
            <Link to={`/tracks?trackId=${practice.trackId}&moduleId=${practice.moduleId}`}>
              Try Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
