import { useState } from 'react';
import {
  useWellbeingAreas,
  timeframeMeta,
  directionLabel,
  directionGroup,
  directionStyle,
  type Timeframe,
  type AreaSummary,
} from '@/hooks/useWellbeingAreas';
import { TimeframeTabs } from './TimeframeTabs';
import { AreaRow } from './AreaRow';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

function overallSentence(area: AreaSummary, previousLabel: string) {
  switch (area.direction) {
    case 'improving':
      return `Things are moving in a better direction than ${previousLabel}.`;
    case 'needs_attention':
      return `Some areas have been harder than ${previousLabel}.`;
    case 'mixed':
      return 'Some areas are up, others are down.';
    case 'stable':
      return `Holding steady compared with ${previousLabel}.`;
    default:
      return 'Keep checking in — a few more days and we can show you a real comparison.';
  }
}

/**
 * Phase 4 Progress: overall direction first, then the eight tracked areas
 * grouped by what they are doing, each opening its own detail screen.
 */
export function WellbeingAreasSection() {
  const [timeframe, setTimeframe] = useState<Timeframe>('30d');
  const { data, isLoading } = useWellbeingAreas(timeframe);
  const meta = timeframeMeta(timeframe);

  const groups = {
    improving: [] as AreaSummary[],
    attention: [] as AreaSummary[],
    stable: [] as AreaSummary[],
  };
  data?.areas.forEach((a) => groups[directionGroup(a.direction)].push(a));

  return (
    <section className="space-y-4">
      <TimeframeTabs value={timeframe} onChange={setTimeframe} />

      {isLoading || !data ? (
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-32 rounded-2xl animate-pulse" style={{ background: '#f0ece3' }} />
          ))}
        </div>
      ) : (
        <>
          <div className="rounded-2xl p-5" style={directionStyle(data.overall.direction)}>
            <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ opacity: 0.75 }}>
              Overall wellbeing
            </p>
            <p className="text-[22px] font-semibold leading-tight mt-1">
              {directionLabel(data.overall.direction)}
            </p>
            <p className="text-[13.5px] mt-1.5 leading-snug" style={{ opacity: 0.9 }}>
              {overallSentence(data.overall, meta.previousLabel)}
            </p>
            <p className="text-[12px] mt-2" style={{ opacity: 0.75 }}>
              Based on {data.checkInCount} check-in{data.checkInCount === 1 ? '' : 's'} in the last {meta.label}
              {data.previousCheckInCount > 0 ? `, compared with ${data.previousCheckInCount} before that` : ''}.
            </p>
          </div>

          {data.lowData && (
            <div className="rounded-2xl p-4" style={{ background: 'hsl(var(--cream))', border: '1px solid #ece9e0' }}>
              <p className="text-[13px] leading-snug" style={{ color: INK_SOFT }}>
                Based on {data.checkInCount} check-in{data.checkInCount === 1 ? '' : 's'} — this may not yet show a
                reliable trend.
              </p>
            </div>
          )}

          {([
            ['Improving', groups.improving],
            ['Needs attention', groups.attention],
            ['Stable', groups.stable],
          ] as const).map(([title, list]) =>
            list.length ? (
              <div key={title} className="rounded-2xl overflow-hidden" style={CARD}>
                <p
                  className="text-[11px] font-semibold uppercase tracking-wider px-4 pt-4 pb-1"
                  style={{ color: MUTED }}
                >
                  {title}
                </p>
                {list.map((a) => (
                  <AreaRow key={a.key} area={a} />
                ))}
              </div>
            ) : null,
          )}

          <p className="text-[12px] px-1 leading-snug" style={{ color: MUTED }}>
            Days without a check-in are shown as "No check-in recorded" — never as zero. Every area uses the same
            0-10 scale where higher is better, including stress.
          </p>
          <p className="text-[12px] px-1" style={{ color: INK }}>
            Comparing the last {meta.label} with {meta.previousLabel}.
          </p>
        </>
      )}
    </section>
  );
}
