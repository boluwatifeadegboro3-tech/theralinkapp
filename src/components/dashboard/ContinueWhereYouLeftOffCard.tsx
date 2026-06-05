import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, PenLine, Activity } from 'lucide-react';
import { useRecentActivity } from '@/hooks/useRecentActivity';
import { useFirstDayChecklist } from '@/hooks/useFirstDayChecklist';

const ICONS = {
  companion: BookOpen,
  journal: PenLine,
  skill: Activity,
} as const;

/**
 * Surfaces the user's last Companion, journal, and skill so they can pick
 * back up exactly where they stopped. Hidden until they have any activity.
 */
export function ContinueWhereYouLeftOffCard() {
  const { items, loading } = useRecentActivity();
  const { completed, total } = useFirstDayChecklist();
  const navigate = useNavigate();

  if (loading || items.length === 0) return null;

  const pct = total ? Math.round((completed / total) * 100) : 0;

  return (
    <section
      aria-label="Continue where you left off"
      className="rounded-2xl border-[1.5px] border-card-border bg-card p-5"
    >
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="eyebrow" style={{ color: '#4a7c6a' }}>Pick up where you left off</p>
          <h3 className="font-display font-light text-lg text-foreground leading-tight">
            Continue your journey
          </h3>
        </div>
        <span className="text-xs text-muted-foreground tabular-nums">{pct}%</span>
      </div>

      <div className="h-1.5 rounded-full bg-background overflow-hidden mb-4">
        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>

      <ul className="space-y-1.5">
        {items.slice(0, 3).map((item) => {
          const Icon = ICONS[item.key];
          return (
            <li key={item.key}>
              <button
                type="button"
                onClick={() => navigate(item.to)}
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left bg-background/60 hover:bg-background border-[1.5px] border-card-border transition-colors"
              >
                <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-medium text-foreground truncate">{item.label}</span>
                  <span className="block text-xs text-muted-foreground truncate">{item.description}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
