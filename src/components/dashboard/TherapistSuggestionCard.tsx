import { useAuth } from '@/contexts/AuthContext';
import { useTherapistSuggestions } from '@/hooks/useTherapistSuggestions';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

function routeForSuggestion(type: string | null, target: string | null) {
  if (!target) return '/dashboard';
  switch (type) {
    case 'companion':
      return `/companions/${target}`;
    case 'skill':
      return `/tools/${target}`;
    case 'journal_prompt':
      return `/journal?prompt=${encodeURIComponent(target)}`;
    case 'track':
      return `/tracks/${target}`;
    case 'assessment':
      return `/assessments/${target}`;
    default:
      return '/dashboard';
  }
}

export function TherapistSuggestionCard() {
  const { user } = useAuth();
  const { suggestions, loading, markDone } = useTherapistSuggestions(user?.id);

  if (loading || !suggestions.length) return null;

  return (
    <div className="space-y-3">
      {suggestions.map((s) => (
        <Card
          key={s.id}
          className="border-primary/25 bg-primary/5 p-4"
        >
          <div className="flex items-start gap-2 mb-2">
            <Heart className="h-4 w-4 text-primary mt-0.5" />
            <div className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                {s.therapist_name || 'Your therapist'}
              </span>{' '}
              suggested this for you
            </div>
          </div>

          <h4 className="font-display text-base text-foreground mb-1">{s.title}</h4>

          {s.personal_note && (
            <p className="text-sm text-foreground/80 italic mb-3 leading-relaxed">
              "{s.personal_note}"
            </p>
          )}

          <div className="flex gap-2 mt-2">
            <Button size="sm" asChild>
              <Link to={routeForSuggestion(s.suggestion_type, s.suggestion_target)}>
                Open <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Link>
            </Button>
            <Button size="sm" variant="ghost" onClick={() => markDone(s.id)}>
              <Check className="h-3.5 w-3.5 mr-1" /> Mark done
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
