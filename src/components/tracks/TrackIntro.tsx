import { Card, CardContent } from '@/components/ui/card';
import { Info, AlertCircle, Brain, Heart, Shield, Anchor } from 'lucide-react';

interface TrackIntroProps {
  /** Track name for display */
  trackName: string;
  /** What this track helps with - outcome statement */
  outcomeStatement?: string;
  /** Custom description of who it's for */
  whoItsFor?: string;
}

const learningObjectives = [
  {
    icon: Brain,
    title: 'Understanding',
    description: 'What is happening and why this makes sense',
  },
  {
    icon: Heart,
    title: 'Coping',
    description: 'What you can do when this shows up',
  },
  {
    icon: Shield,
    title: 'Impact Reduction',
    description: 'How to stop this from taking over your day',
  },
  {
    icon: Anchor,
    title: 'Stability',
    description: 'How to rebuild routine and control over time',
  },
];

export function TrackIntro({ 
  trackName, 
  outcomeStatement,
  whoItsFor,
}: TrackIntroProps) {
  // Generate sensible defaults based on track name
  const getDefaultWhoItsFor = () => {
    const name = trackName.toLowerCase();
    if (name.includes('anxiety') || name.includes('worry')) {
      return 'Anyone experiencing frequent worry or anxious thoughts';
    }
    if (name.includes('depression') || name.includes('low mood')) {
      return 'Anyone going through low mood or feeling disconnected';
    }
    if (name.includes('stress') || name.includes('burnout')) {
      return 'Anyone feeling overwhelmed or stretched thin';
    }
    if (name.includes('transition') || name.includes('change')) {
      return 'Anyone navigating major life changes or uncertainty';
    }
    if (name.includes('relationship') || name.includes('boundary')) {
      return 'Anyone working on healthier connections with others';
    }
    if (name.includes('grief') || name.includes('loss')) {
      return 'Anyone processing loss or significant endings';
    }
    if (name.includes('self') || name.includes('esteem') || name.includes('worth')) {
      return 'Anyone working on their relationship with themselves';
    }
    if (name.includes('sleep') || name.includes('rest')) {
      return 'Anyone struggling with rest or sleep patterns';
    }
    return 'Anyone looking for gentle, practical support';
  };

  const displayWhoItsFor = whoItsFor || getDefaultWhoItsFor();
  const displayOutcome = outcomeStatement || 
    `This track helps you understand what's happening and take small steps to cope better in daily life.`;

  return (
    <Card className="bg-primary/5 border-primary/20 animate-fade-in">
      <CardContent className="py-5 space-y-5">
        {/* Learning Objectives */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">
            This track will help you with:
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {learningObjectives.map((objective) => (
              <div 
                key={objective.title}
                className="flex items-start gap-2.5 p-2.5 rounded-lg bg-background/50"
              >
                <objective.icon className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">{objective.title}</p>
                  <p className="text-xs text-muted-foreground">{objective.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* What this track helps with */}
        <div className="flex items-start gap-3 pt-2 border-t border-primary/10">
          <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-1">
              What this track helps with
            </h3>
            <p className="text-sm text-muted-foreground">{displayOutcome}</p>
          </div>
        </div>

        {/* Who it's for */}
        <div className="pl-8">
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">For:</span> {displayWhoItsFor}
          </p>
        </div>

        {/* Important disclaimer */}
        <div className="flex items-start gap-3 pt-2 border-t border-primary/10">
          <AlertCircle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            This is self-help content, not therapy or medical care. 
            It does not diagnose or treat conditions. 
            If you need professional support, please seek help from a qualified provider.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
