import { format, parseISO } from 'date-fns';
import type { ProgressMetrics } from '@/hooks/useProgressMetrics';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

/** Mood colour ramp: deeper green means a better day. */
function cellStyle(mood: number | null, checkedIn: boolean) {
  if (!checkedIn) return { background: '#f4f1ea', border: '1px solid #ece9e0' };
  if (mood == null) return { background: '#e6e2d8', border: '1px solid #ddd8cc' };
  if (mood >= 8) return { background: 'var(--positive-fg)', border: '1px solid var(--positive-fg)' };
  if (mood >= 6) return { background: '#6aa584', border: '1px solid #6aa584' };
  if (mood >= 4) return { background: '#c3d9c9', border: '1px solid #b6cfbe' };
  return { background: '#e6bfae', border: '1px solid #dcb2a0' };
}

/**
 * One square per day. Shows how consistently someone checked in and how the
 * days felt, without asking them to read a chart.
 */
export function CheckInGridCard({
  grid,
  daysWithCheckIn,
  daysInRange,
}: {
  grid: ProgressMetrics['grid'];
  daysWithCheckIn: number;
  daysInRange: number;
}) {
  const pct = daysInRange ? Math.round((daysWithCheckIn / daysInRange) * 100) : 0;
  return (
    <div className="rounded-2xl p-5" style={CARD}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
          Check-ins
        </p>
        <p className="text-[12.5px]" style={{ color: INK_SOFT }}>
          {daysWithCheckIn} of {daysInRange} days
        </p>
      </div>

      <div className="mt-3 h-1.5 w-full rounded-full" style={{ background: '#f0ece3' }}>
        <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: 'var(--positive-fg)' }} />
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {grid.map((g) => (
          <div
            key={g.date}
            title={`${format(parseISO(g.date), 'd MMM')}${g.mood != null ? ` · mood ${g.mood}/10` : g.checkedIn ? ' · checked in' : ' · no check-in'}`}
            className="h-5 w-5 rounded-[6px]"
            style={cellStyle(g.mood, g.checkedIn)}
          />
        ))}
      </div>

      <div className="mt-3 flex items-center gap-3 flex-wrap">
        <span className="text-[11.5px]" style={{ color: MUTED }}>Lower mood</span>
        <div className="flex gap-1">
          {['#e6bfae', '#c3d9c9', '#6aa584', 'var(--positive-fg)'].map((c) => (
            <span key={c} className="h-3 w-3 rounded-[4px]" style={{ background: c }} />
          ))}
        </div>
        <span className="text-[11.5px]" style={{ color: MUTED }}>Better mood</span>
        <span className="text-[11.5px] ml-auto" style={{ color: MUTED }}>
          <span className="inline-block h-3 w-3 rounded-[4px] align-middle mr-1" style={{ background: '#f4f1ea', border: '1px solid #ece9e0' }} />
          No check-in
        </span>
      </div>

      <p className="text-[12.5px] mt-3 leading-snug" style={{ color: INK }}>
        Checking in more often makes everything else on this page more accurate.
      </p>
    </div>
  );
}
