import { X, AlertCircle } from 'lucide-react';
import { useTheraDiscoveries } from '@/hooks/useTheraDiscoveries';
import { format } from 'date-fns';

const ACCENT = 'hsl(var(--sage))';
const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';

const KIND_LABEL: Record<string, string> = {
  pattern: 'Pattern',
  win: 'Win',
  trigger: 'Trigger',
  growth: 'Growth',
  relationship: 'Relationship',
};

const CERTAINTY_LABEL: Record<string, string> = {
  observed: 'Observed',
  likely: 'Likely',
  hypothesis: 'Maybe',
};

/**
 * "What Thera has noticed". weekly memory-driven discoveries.
 * Always cites evidence and lets the user dismiss or flag as inaccurate.
 */
export function WeeklyDiscoveriesCard() {
  const { discoveries, loading, dismiss, markInaccurate } = useTheraDiscoveries(6);

  if (loading || discoveries.length === 0) return null;

  return (
    <section className="space-y-3">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: ACCENT }}>
          What Thera has noticed
        </p>
        <p className="text-[12px] mt-0.5" style={{ color: INK_SOFT }}>
          Soft observations from your week. Tap × to dismiss, flag if it doesn't fit.
        </p>
      </div>
      <div className="space-y-2.5">
        {discoveries.map((d) => (
          <article
            key={d.id}
            className="relative rounded-2xl px-4 py-3.5 pr-9 bg-card"
            style={{ border: '1px solid rgba(74,124,106,0.18)', borderLeft: `3px solid ${ACCENT}` }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="eyebrow" style={{ color: ACCENT }}>
                {KIND_LABEL[d.kind] ?? 'Notice'}
              </span>
              <span className="text-[10px] uppercase tracking-wider" style={{ color: MUTED }}>
                · {CERTAINTY_LABEL[d.certainty] ?? d.certainty}
              </span>
              <span className="text-[10px] ml-auto" style={{ color: MUTED }}>
                {format(new Date(d.created_at), 'MMM d')}
              </span>
            </div>
            <p className="text-[14px] leading-relaxed" style={{ color: INK }}>{d.body}</p>
            <button
              type="button"
              onClick={() => markInaccurate(d.id)}
              className="mt-2 inline-flex items-center gap-1 text-[11px]"
              style={{ color: INK_SOFT }}
            >
              <AlertCircle className="h-3 w-3" /> Doesn't fit me
            </button>
            <button
              type="button"
              onClick={() => dismiss(d.id)}
              aria-label="Dismiss"
              className="absolute top-2.5 right-2.5 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
