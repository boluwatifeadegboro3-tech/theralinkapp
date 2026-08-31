import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ArrowRight, Heart } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useFocusAreas } from '@/hooks/useFocusAreas';

const DISMISS_KEY = 'theralink_welcome_card_dismissed';
const SHOW_FOR_HOURS = 48;

/**
 * Warm one-line welcome shown to brand-new users for the first ~48h.
 * CTA either opens Focus Areas (if none set) or dismisses the card.
 */
export function WelcomeCard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const { hasAny } = useFocusAreas();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try { setDismissed(localStorage.getItem(DISMISS_KEY) === 'true'); } catch {}
  }, []);

  const isFresh = useMemo(() => {
    if (!profile?.created_at) return false;
    const hrs = (Date.now() - new Date(profile.created_at).getTime()) / 3_600_000;
    return hrs < SHOW_FOR_HOURS;
  }, [profile?.created_at]);

  if (dismissed || !isFresh) return null;

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, 'true'); } catch {}
    setDismissed(true);
  };

  const ctaLabel = hasAny ? 'Show me what to do first' : 'Tell us what you are carrying';
  const ctaRoute = hasAny ? '/check-in' : '/profile/focus-areas';

  return (
    <section
      aria-label="Welcome to Theralink"
      className="rounded-2xl border-[1.5px] border-primary/25 p-5"
      style={{ background: 'linear-gradient(135deg, #f0faf4 0%, #f5ede8 100%)' }}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
            <Heart className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>Welcome</p>
            <h3 className="font-display font-light text-lg text-foreground leading-tight">
              Welcome to <em className="text-gold not-italic italic">Theralink</em>
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss welcome"
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-background/60 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="text-sm text-foreground/85 leading-snug mb-4">
        This is your private support space. Tell us what you are carrying and we will
        guide you to the tools that can help right now.
      </p>

      <button
        type="button"
        onClick={() => navigate(ctaRoute)}
        className="w-full inline-flex items-center justify-between gap-3 rounded-xl bg-primary text-primary-foreground px-4 py-3 text-sm font-medium hover:bg-primary/90 transition-colors"
      >
        <span>{ctaLabel}</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </section>
  );
}
