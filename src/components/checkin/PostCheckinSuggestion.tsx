import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sparkles, Wind, Brain, Heart, ArrowRight, Zap, MessageCircle } from 'lucide-react';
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
  titleKey: string;
  descriptionKey: string;
  actionKey: string;
  link: string;
  color: string;
}

const getSuggestions = (mood: number, stress: number, feelingTags: string[]): Suggestion[] => {
  const suggestions: Suggestion[] = [];
  const tagsLower = feelingTags.map(t => t.toLowerCase());

  // Very low mood - offer to talk to Thera (AI support)
  if (mood <= 3) {
    suggestions.push({
      icon: MessageCircle,
      titleKey: 'suggestions.talkToThera.title',
      descriptionKey: 'suggestions.talkToThera.description',
      actionKey: 'suggestions.talkToThera.action',
      link: '/support-chat',
      color: 'text-purple-500',
    });
  }

  // High stress scenario
  if (stress >= 7) {
    suggestions.push({
      icon: Wind,
      titleKey: 'suggestions.breathing.title',
      descriptionKey: 'suggestions.breathing.description',
      actionKey: 'suggestions.breathing.action',
      link: '/emergency-calm?start=breathing',
      color: 'text-primary',
    });
  }

  // Low mood scenario (4 or below but not very low)
  if (mood <= 4 && mood > 3) {
    suggestions.push({
      icon: Heart,
      titleKey: 'suggestions.bodyScan.title',
      descriptionKey: 'suggestions.bodyScan.description',
      actionKey: 'suggestions.bodyScan.action',
      link: '/emergency-calm?start=body-scan',
      color: 'text-rose-500',
    });
  }

  // Anxiety-related tags
  if (tagsLower.some(t => ['anxious', 'worried', 'nervous', 'overwhelmed', 'stressed'].includes(t))) {
    suggestions.push({
      icon: Brain,
      titleKey: 'suggestions.grounding.title',
      descriptionKey: 'suggestions.grounding.description',
      actionKey: 'suggestions.grounding.action',
      link: '/emergency-calm?start=grounding',
      color: 'text-blue-500',
    });
  }

  // Rumination-related tags
  if (tagsLower.some(t => ['overthinking', 'ruminating', 'stuck', 'confused'].includes(t))) {
    suggestions.push({
      icon: Zap,
      titleKey: 'suggestions.thoughtReset.title',
      descriptionKey: 'suggestions.thoughtReset.description',
      actionKey: 'suggestions.thoughtReset.action',
      link: '/emergency-calm?start=breathing',
      color: 'text-amber-500',
    });
  }

  // Return top 2 most relevant suggestions
  return suggestions.slice(0, 2);
};

export function PostCheckinSuggestion({ mood, stress, feelingTags, onDismiss }: PostCheckinSuggestionProps) {
  const { t } = useTranslation('dashboard');
  const suggestions = getSuggestions(mood, stress, feelingTags);

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-primary">
        <Sparkles className="h-5 w-5" />
        <span className="font-medium">{t('suggestions.title')}</span>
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
                    <h4 className="font-medium text-foreground mb-1">{t(suggestion.titleKey)}</h4>
                    <p className="text-sm text-muted-foreground mb-3">{t(suggestion.descriptionKey)}</p>
                    <Link to={suggestion.link}>
                      <Button variant="hero" size="sm" className="w-full sm:w-auto">
                        {t(suggestion.actionKey)}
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
            {t('suggestions.exploreTracks')}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Button variant="ghost" onClick={onDismiss} className="w-full text-muted-foreground">
          {t('suggestions.continueDashboard')}
        </Button>
      </div>
    </div>
  );
}