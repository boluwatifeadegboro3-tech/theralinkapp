import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { useFirstDayChecklist } from '@/hooks/useFirstDayChecklist';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { derivedGroupsFromIds } from '@/lib/focusLens';

const SHOW_FOR_DAYS = 7;

// Lightweight focus-area weighting per checklist item.
const ITEM_WEIGHTS: Record<string, string[]> = {
  check_in: [],
  companion: ['relationships', 'identity_and_meaning', 'loss_and_change', 'hidden_struggles'],
  skill: ['trauma_and_past', 'daily_life_and_self', 'big_life_moments'],
  journal: ['identity_and_meaning', 'daily_life_and_self', 'loss_and_change'],
  circle: ['relationships', 'loss_and_change', 'parenthood', 'hidden_struggles'],
};

/**
 * "Start Here" — a persistent dashboard card for the first 7 days that guides
 * a new user through five concrete first actions. Auto-completes from real
 * activity (check_ins, user_tool_entries, journal text). Dismissible.
 */
export function GettingStartedChecklist() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const { items, completed, total, loading, dismissed, dismiss } = useFirstDayChecklist();
  const { ids } = useFocusAreas();

  const isNewUser = useMemo(() => {
    if (!profile?.created_at) return false;
    const days = (Date.now() - new Date(profile.created_at).getTime()) / 86_400_000;
    return days < SHOW_FOR_DAYS;
  }, [profile?.created_at]);

  const orderedItems = useMemo(() => {
    if (!ids.length) return items;
    const activeGroups = new Set(derivedGroupsFromIds(ids));
    return [...items].sort((a, b) => {
      const aScore = ITEM_WEIGHTS[a.key]?.some((g) => activeGroups.has(g as any)) ? 1 : 0;
      const bScore = ITEM_WEIGHTS[b.key]?.some((g) => activeGroups.has(g as any)) ? 1 : 0;
      // Pending items first, then by focus-relevance.
      if (a.done !== b.done) return a.done ? 1 : -1;
      return bScore - aScore;
    });
  }, [items, ids]);

  if (loading || dismissed) return null;
  if (!isNewUser && completed >= total) return null;
  if (completed >= total) return null;

  const pct = Math.round((completed / total) * 100);

  return (
    <section
      aria-label="Getting started"
      className="rounded-2xl border-[1.5px] border-primary/25 bg-card p-5 shadow-sm"
      style={{ background: 'linear-gradient(135deg, #f5ede8 0%, #f0faf4 100%)' }}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="eyebrow" style={{ color: '#4a7c6a' }}>Start here</p>
            <h3 className="font-display font-light text-lg text-foreground leading-tight">
              New to <em className="text-gold not-italic italic">Theralink?</em>
            </h3>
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

      <p className="text-sm text-foreground/80 mb-3 leading-snug">
        Follow these steps to get the most from your support space.
      </p>

      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
          <span>{completed} of {total} completed</span>
          <span>{pct}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-background/70 overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <ul className="space-y-1.5">
        {orderedItems.map((item) => (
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
