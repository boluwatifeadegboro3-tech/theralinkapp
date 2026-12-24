import { useState } from 'react';
import { ArrowRight, ChevronDown, BookOpen, Moon, RotateCcw, Settings2, Sprout } from 'lucide-react';
import { withReturnRoute } from '@/lib/returnRoute';
import { Link, useLocation } from 'react-router-dom';
import { usePersonalRecommendations } from '@/hooks/usePersonalRecommendations';
import type { PersonalRecommendation } from '@/lib/personalRecommendations';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';

const ICONS: Record<PersonalRecommendation['kind'], typeof RotateCcw> = {
  again: RotateCcw,
  read: BookOpen,
  programme: Sprout,
  sleep: Moon,
};

/** Private, deterministic suggestions. Every card shows its real evidence. */
export function PersonalizedRecommendationsCard() {
  const say = useSay();
  const { read } = useReading();
  const location = useLocation();
  const { data: recommendations, isLoading } = usePersonalRecommendations();
  const [open, setOpen] = useState(false);
  if (isLoading || !recommendations?.length) return null;

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6" aria-labelledby="picked-for-you-heading">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="picked-for-you-heading" className="font-display text-xl text-foreground">
            <button type="button" aria-expanded={open} aria-controls="picked-for-you-list" onClick={() => setOpen(!open)}
              className="flex items-center gap-2 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {say('Picked for you')}
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium tabular-nums text-primary">{recommendations.length}</span>
              <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </h2>
          {open && <p className="mt-1 text-sm leading-6 text-muted-foreground">{say('Suggestions from your chosen focuses and saved activity, with the reason shown.')}</p>}
        </div>
        <Link to="/settings" aria-label={say('Open personalisation privacy controls')} className="rounded-md p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Settings2 className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      {open && <ul id="picked-for-you-list" className="unfold mt-4 divide-y divide-border">
        {recommendations.map((recommendation) => {
          const Icon = ICONS[recommendation.kind];
          return (
            <li key={recommendation.id}>
              <Link to={withReturnRoute(recommendation.to, `${location.pathname}${location.search}${location.hash}`)} className="group tactile flex items-center gap-3 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-foreground">{recommendation.kind === 'read' || recommendation.kind === 'programme' ? read(recommendation.title) : recommendation.title}</span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{recommendation.reason}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>}
      {open && <p className="mt-2 text-xs leading-5 text-muted-foreground">{say('These stay private to you. Turn off Personalised suggestions in Settings whenever you like.')}</p>}
    </section>
  );
}
