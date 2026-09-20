import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { X, ArrowRight, Heart, Check } from 'lucide-react';
import { useFirstDayChecklist } from '@/hooks/useFirstDayChecklist';

/**
 * Single unified onboarding card for new users.
 * Replaces the old WelcomeCard + JourneyPill pair.
 *
 * Visibility:
 *  - Hidden while loading
 *  - Hidden once all steps complete (auto-dismisses)
 *  - Hidden if user explicitly dismisses
 */
export function FirstJourneyCard() {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { items, completed, total, loading, dismissed, dismiss } = useFirstDayChecklist();
  const [expanded, setExpanded] = useState(true);

  if (loading || dismissed || completed >= total) return null;

  const nextIdx = items.findIndex((i) => !i.done);
  const next = items[nextIdx];

  return (
    <section
      aria-label={t('firstJourneyCard.ariaLabel')}
      className="rounded-2xl border-[1.5px] border-primary/25 p-5"
      style={{ background: 'linear-gradient(135deg, #f0faf4 0%, #f5ede8 100%)' }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
            <Heart className="h-5 w-5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>{t('firstJourneyCard.eyebrow')}</p>
            <h3 className="font-display font-light text-lg text-foreground leading-tight">
              {t('firstJourneyCard.titlePrefix')} <em className="text-gold not-italic italic">{t('firstJourneyCard.titleEmphasis')}</em>
              <span className="ml-2 text-xs font-sans text-muted-foreground">
                {completed}/{total}
              </span>
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t('firstJourneyCard.dismiss')}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-background/60 transition-colors shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="text-sm text-foreground/85 leading-snug mb-4">
        {t('firstJourneyCard.intro')}
      </p>

      {expanded && (
        <ul className="space-y-2.5 mb-4">
          {items.map((item, i) => {
            const isNext = !item.done && i === nextIdx;
            return (
              <li key={item.key}>
                <button
                  type="button"
                  disabled={item.done}
                  onClick={() => navigate(item.to)}
                  className={`w-full flex items-start gap-3 text-left rounded-lg px-2 py-1.5 transition-colors ${
                    item.done ? 'opacity-60' : 'hover:bg-background/50'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                      item.done ? 'bg-primary' : 'border-[1.5px] border-muted-foreground/30'
                    }`}
                  >
                    {item.done ? (
                      <Check className="h-3 w-3 text-primary-foreground" />
                    ) : (
                      <span className="text-[10px] text-muted-foreground font-medium">{i + 1}</span>
                    )}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span
                      className={`block text-sm font-medium leading-snug ${
                        item.done ? 'text-muted-foreground line-through' : 'text-foreground'
                      }`}
                    >
                      {item.label}
                    </span>
                    {isNext && (
                      <span className="block text-xs text-muted-foreground mt-0.5 leading-snug">
                        {item.description}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => next && navigate(next.to)}
          className="flex-1 inline-flex items-center justify-between gap-3 rounded-xl bg-primary text-primary-foreground px-4 py-3 text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <span>{next ? t('firstJourneyCard.continueWithLabel', { label: next.label }) : t('firstJourneyCard.continueJourney')}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-xs text-muted-foreground hover:text-foreground px-2 py-2"
        >
          {expanded ? t('firstJourneyCard.hideSteps') : t('firstJourneyCard.showSteps')}
        </button>
      </div>
    </section>
  );
}
