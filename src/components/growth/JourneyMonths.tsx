import { parseISO } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';
import type { TimelineEvent } from '@/hooks/useJourneyData';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const ACCENT = 'hsl(var(--sage))';

interface Props {
  events: TimelineEvent[];
}

/**
 * The story part of Progress: what happened, month by month, newest first.
 * Plain English, no charts — the numbers live in "See the detail".
 */
export function JourneyMonths({ events }: Props) {
  const { t } = useTranslation('dashboard');
  if (!events || events.length === 0) return null;

  // Group newest-first by calendar month.
  const groups: { key: string; label: string; items: TimelineEvent[] }[] = [];
  const sorted = [...events].sort((a, b) => (a.date < b.date ? 1 : -1));
  for (const e of sorted) {
    let d: Date;
    try {
      d = parseISO(e.date);
    } catch {
      continue;
    }
    if (Number.isNaN(d.getTime())) continue;
    const key = format(d, 'yyyy-MM');
    let g = groups.find((x) => x.key === key);
    if (!g) {
      g = { key, label: format(d, 'MMMM yyyy'), items: [] };
      groups.push(g);
    }
    g.items.push(e);
  }

  return (
    <section className="rounded-2xl p-5" style={{ background: 'hsl(var(--card))', border: '1px solid var(--neutral-divider)' }}>
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
        {t('progress.journeyMonths.title')}
      </p>

      <div className="mt-4 space-y-6">
        {groups.map((g) => (
          <div key={g.key}>
            <p className="text-[12.5px] font-semibold mb-2" style={{ color: ACCENT }}>
              {g.label}
            </p>
            <ol className="relative space-y-3.5">
              <span
                aria-hidden="true"
                className="absolute left-[5px] top-2 bottom-2 w-px"
                style={{ background: 'rgba(74,124,106,0.25)' }}
              />
              {g.items.map((e) => (
                <li key={e.id} className="relative pl-6">
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full"
                    style={{ background: 'hsl(var(--card))', border: `2px solid ${ACCENT}` }}
                  />
                  <p className="text-[13.5px] font-semibold leading-snug" style={{ color: INK }}>
                    {e.title}
                  </p>
                  {e.body && (
                    <p className="text-[13px] leading-snug mt-0.5" style={{ color: INK_SOFT }}>
                      {e.body}
                    </p>
                  )}
                  <p className="text-[10.5px] mt-1 uppercase tracking-wider" style={{ color: MUTED }}>
                    {format(parseISO(e.date), 'EEE d MMM')}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
