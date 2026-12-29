import { useAuth } from '@/lib/auth';
import { safeHttpUrl } from '@/lib/safeUrl';
import { useTranslation } from 'react-i18next';
import { useTherapistSuggestions } from '@/hooks/useTherapistSuggestions';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, ArrowRight, Check } from 'lucide-react';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { DashboardCardSkeleton } from './DashboardCardSkeleton';
import { riseIn } from '@/lib/motion';

function routeForSuggestion(type: string | null, target: string | null) {
  if (!target) return '/dashboard';
  switch (type) {
    case 'skill':
      return `/tools/${target}`;
    case 'journal_prompt':
      return `/journal/new?prompt=${encodeURIComponent(target)}`;
    case 'track':
      return '/tracks';
    case 'assessment':
      return `/assessment/${target}`;
    case 'moment':
      return `/moments/${encodeURIComponent(target)}`;
    case 'library_guide':
      return `/library?guide=${encodeURIComponent(target)}`;
    case 'custom':
      return `/journal/new?title=${encodeURIComponent(target)}`;
    default:
      return '/dashboard';
  }
}

export function TherapistSuggestionCard() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { suggestions, loading, markDone } = useTherapistSuggestions(user?.id);
  const reduceMotion = useReducedMotion();

  if (loading) return <DashboardCardSkeleton lines={2} />;
  if (!suggestions.length) return null;

  return (
    <div className="space-y-3">
      {suggestions.map((s, index) => (
        <motion.div
          key={s.id}
          initial={reduceMotion ? false : riseIn.initial}
          animate={riseIn.animate}
          transition={{ ...riseIn.transition, delay: reduceMotion ? 0 : index * 0.05 }}
        >
        <Card className="border-primary/25 bg-primary/5 p-4">
          <div className="flex items-start gap-2 mb-2">
            <Heart className="h-4 w-4 text-primary mt-0.5" />
            <div className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                {s.therapist_name || t('therapistSuggestionCard.defaultTherapistName')}
              </span>{' '}
              {t('therapistSuggestionCard.suggestedForYou')}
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
              {safeHttpUrl((s as { resource_url?: string | null }).resource_url) ? (
                <a href={safeHttpUrl((s as { resource_url?: string | null }).resource_url)!} target="_blank" rel="noopener noreferrer">
                  {t('therapistSuggestionCard.open')} <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </a>
              ) : (
                <Link to={routeForSuggestion(s.suggestion_type, s.suggestion_target)}>
                  {t('therapistSuggestionCard.open')} <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Link>
              )}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => markDone(s.id)}>
              <Check className="h-3.5 w-3.5 mr-1" /> {t('therapistSuggestionCard.markDone')}
            </Button>
          </div>
        </Card>
        </motion.div>
      ))}
    </div>
  );
}
