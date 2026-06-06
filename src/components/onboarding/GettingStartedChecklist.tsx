import { useNavigate } from 'react-router-dom';
import { Check, X, ArrowRight, PartyPopper } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirstDayChecklist } from '@/hooks/useFirstDayChecklist';
import { TheralinkLogo } from '@/components/TheralinkLogo';

/**
 * "Start Here" — a persistent dashboard card that walks a new user through
 * five concrete first actions, personalised to what they told us they were
 * carrying. When the user completes all 5, it becomes a one-time celebration
 * card with a single suggested next action based on their focus areas.
 */
export function GettingStartedChecklist() {
  const navigate = useNavigate();
  const {
    items,
    completed,
    total,
    loading,
    dismissed,
    dismiss,
    journey,
    celebrated,
    markCelebrated,
  } = useFirstDayChecklist();

  if (loading || dismissed) return null;
  if (completed >= total && celebrated) return null;

  const pct = Math.round((completed / total) * 100);
  const isComplete = completed >= total;

  if (isComplete) {
    return (
      <section
        aria-label="First journey complete"
        className="rounded-2xl border-[1.5px] border-primary/25 bg-card p-5 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #f0faf4 0%, #f5ede8 100%)' }}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
              <PartyPopper className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="eyebrow" style={{ color: '#4a7c6a' }}>Well done</p>
              <h3 className="font-display font-light text-lg text-foreground leading-tight">
                You have completed your first <em className="text-gold not-italic italic">Theralink journey</em>
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={markCelebrated}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-background/60 transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm text-foreground/85 mb-4 leading-snug">
          A good next step, built around {journey.builtAround}: keep going with{' '}
          <span className="font-medium text-foreground">{journey.companion.label.replace(/^Meet (your |a )/, '')}</span>.
        </p>

        <button
          type="button"
          onClick={() => { markCelebrated(); navigate(journey.companion.route); }}
          className="w-full inline-flex items-center justify-between gap-3 rounded-xl bg-primary text-primary-foreground px-4 py-3 text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <span>Continue: {journey.companion.label}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label="Getting started"
      className="rounded-2xl border-[1.5px] border-primary/25 bg-card p-5 shadow-sm"
      style={{ background: 'linear-gradient(135deg, #f5ede8 0%, #f0faf4 100%)' }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <TheralinkLogo size="sm" className="!h-6" />
          </div>
          <div>
            <p className="eyebrow" style={{ color: '#4a7c6a' }}>Start here</p>
            <h3 className="font-display font-light text-lg text-foreground leading-tight">
              Your first <em className="text-gold not-italic italic">Theralink journey</em>
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Built around {journey.builtAround}.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-background/60 transition-colors"
          aria-label="Dismiss Start Here"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed mb-4">
        A 5-step gentle intro that mirrors how Theralink works day-to-day: notice how you feel,
        meet a Companion for what you're carrying, try one body-first skill, write one honest
        line, and find people on a similar path. About 10 minutes total — pause anytime, pick
        up where you left off.
      </p>

      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
          <span>{completed} of {total} completed</span>
          <span>{pct}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-background/70 overflow-hidden">
          <div className="h-full bg-primary transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item.key}>
            <button
              type="button"
              onClick={() => navigate(item.to)}
              className={cn(
                'w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                item.done
                  ? 'opacity-60 hover:opacity-100 hover:bg-background/50'
                  : 'bg-background/60 hover:bg-background border-[1.5px] border-card-border'
              )}
            >
              <span
                className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors',
                  item.done ? 'bg-primary text-primary-foreground' : 'bg-background border-[1.5px] border-card-border'
                )}
                aria-hidden
              >
                {item.done && <Check className="h-3.5 w-3.5" />}
              </span>
              <span className="flex-1 min-w-0">
                <span className={cn('block text-sm font-medium', item.done ? 'line-through text-muted-foreground' : 'text-foreground')}>
                  {item.label}
                </span>
                <span className="block text-xs text-muted-foreground truncate">{item.description}</span>
              </span>
              {!item.done && <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
