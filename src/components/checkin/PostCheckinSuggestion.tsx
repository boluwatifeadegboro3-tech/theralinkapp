import { Link } from 'react-router-dom';
import { Sparkles, Wind, Brain, Heart, ArrowRight, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface PostCheckinSuggestionProps {
  mood: number;
  stress: number;
  feelingTags: string[];
  onDismiss: () => void;
}

interface Suggestion {
  icon: React.ElementType;
  title: string;
  description: string;
  action: string;
  link: string;
  color: string;
}

const getSuggestions = (mood: number, stress: number, feelingTags: string[]): Suggestion[] => {
  const suggestions: Suggestion[] = [];
  const tagsLower = feelingTags.map(t => t.toLowerCase());

  // High stress scenario
  if (stress >= 7) {
    suggestions.push({
      icon: Wind,
      title: 'Quick Breathing Exercise',
      description: 'Your stress is elevated. A 60-second breathing reset can help activate your calm response.',
      action: 'Try Now',
      link: '/emergency-calm?start=breathing',
      color: 'text-primary',
    });
  }

  // Low mood scenario
  if (mood <= 4) {
    suggestions.push({
      icon: Heart,
      title: 'Gentle Body Scan',
      description: 'When mood is low, reconnecting with your body can help. This takes less than 2 minutes.',
      action: 'Start Scan',
      link: '/emergency-calm?start=body-scan',
      color: 'text-rose-500',
    });
  }

  // Anxiety-related tags
  if (tagsLower.some(t => ['anxious', 'worried', 'nervous', 'overwhelmed', 'stressed'].includes(t))) {
    suggestions.push({
      icon: Brain,
      title: '5-4-3-2-1 Grounding',
      description: 'Your mind seems busy. This sensory exercise interrupts anxious thought patterns.',
      action: 'Ground Yourself',
      link: '/emergency-calm?start=grounding',
      color: 'text-blue-500',
    });
  }

  // Rumination-related tags
  if (tagsLower.some(t => ['overthinking', 'ruminating', 'stuck', 'confused'].includes(t))) {
    suggestions.push({
      icon: Zap,
      title: 'Thought Reset',
      description: 'When thoughts spiral, a structured breathing exercise can help create mental space.',
      action: 'Reset',
      link: '/emergency-calm?start=breathing',
      color: 'text-amber-500',
    });
  }

  // Return top 2 most relevant suggestions
  return suggestions.slice(0, 2);
};

export function PostCheckinSuggestion({ mood, stress, feelingTags, onDismiss }: PostCheckinSuggestionProps) {
  const suggestions = getSuggestions(mood, stress, feelingTags);

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-primary">
        <Sparkles className="h-5 w-5" />
        <span className="font-medium">Based on how you're feeling</span>
      </div>

      <div className="space-y-3">
        {suggestions.map((suggestion, index) => {
          const Icon = suggestion.icon;
          return (
            <Card key={index} className="border-border/50 bg-card/50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0`}>
                    <Icon className={`h-5 w-5 ${suggestion.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground mb-1">{suggestion.title}</h4>
                    <p className="text-sm text-muted-foreground mb-3">{suggestion.description}</p>
                    <Link to={suggestion.link}>
                      <Button variant="hero" size="sm" className="w-full sm:w-auto">
                        {suggestion.action}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-col gap-2 pt-2">
        <Link to="/tracks">
          <Button variant="outline" className="w-full">
            Explore Guided Tracks
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Button variant="ghost" onClick={onDismiss} className="w-full text-muted-foreground">
          Continue to Dashboard
        </Button>
      </div>
    </div>
  );
}
