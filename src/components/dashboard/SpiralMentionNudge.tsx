import { useState } from 'react';
import { X } from 'lucide-react';
import { useSpiralWeekCount, getIsoWeekKey } from '@/hooks/useSpiralWeekCount';

/**
 * SpiralMentionNudge — soft, once-per-week.
 *
 * Surfaces when a user has reached for grounding 3+ times in the past 7 days.
 * Dismissible per ISO week (localStorage). No clinical judgment, no pressure.
 */
export function SpiralMentionNudge() {
  const { count, loading } = useSpiralWeekCount();
  const weekKey = getIsoWeekKey();
  const dismissKey = `theralink_spiral_nudge_${weekKey}`;
  const [dismissed, setDismissed] = useState(() => {
    try {
      return window.localStorage.getItem(dismissKey) === '1';
    } catch {
      return false;
    }
  });

  if (loading || dismissed || count < 3) return null;

  const dismiss = () => {
    try {
      window.localStorage.setItem(dismissKey, '1');
    } catch {
      /* ignore */
    }
    setDismissed(true);
  };

  return (
    <div className="relative rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 pr-9 text-sm text-foreground">
      <p>
        You&apos;ve reached for grounding{' '}
        <span className="font-semibold text-primary">{count} times</span> this week. Worth
        mentioning in your next session?
      </p>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss for this week"
        className="absolute top-2.5 right-2.5 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
