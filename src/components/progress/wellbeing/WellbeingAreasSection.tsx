import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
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

function overallSentence(t: TFunction, area: AreaSummary, previousLabel: string) {
  switch (area.direction) {
    case 'improving':
      return t('progress.wellbeingAreas.overallSentence.improving', { previousLabel });
    case 'needs_attention':
      return t('progress.wellbeingAreas.overallSentence.needsAttention', { previousLabel });
    case 'mixed':
      return t('progress.wellbeingAreas.overallSentence.mixed');
    case 'stable':
      return t('progress.wellbeingAreas.overallSentence.stable', { previousLabel });
    default:
      return t('progress.wellbeingAreas.overallSentence.default');
  }
}

/**
 * Phase 4 Progress: overall direction first, then the eight tracked areas
 * grouped by what they are doing, each opening its own detail screen.
 */
export function WellbeingAreasSection() {
  const { t } = useTranslation('dashboard');
  const [timeframe, setTimeframe] = useState<Timeframe>('30d');
  const { data, isLoading } = useWellbeingAreas(timeframe);
  const meta = timeframeMeta(t, timeframe);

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
            <div key={i} className="h-32 rounded-2xl animate-pulse" style={{ background: 'var(--neutral-skeleton)' }} />
          ))}
        </div>
      ) : (
        <>
          <div className="rounded-2xl p-5" style={directionStyle(data.overall.direction)}>
            <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ opacity: 0.75 }}>
              {t('progress.wellbeingAreas.overallWellbeing')}
            </p>
            <p className="text-[22px] font-semibold leading-tight mt-1">
              {directionLabel(t, data.overall.direction)}
            </p>
            <p className="text-[13.5px] mt-1.5 leading-snug" style={{ opacity: 0.9 }}>
              {overallSentence(t, data.overall, meta.previousLabel)}
            </p>
            <p className="text-[12px] mt-2" style={{ opacity: 0.75 }}>
              {data.previousCheckInCount > 0
                ? t('progress.wellbeingAreas.basedOnWithPrevious', { count: data.checkInCount, label: meta.label, previousCount: data.previousCheckInCount })
                : t('progress.wellbeingAreas.basedOn', { count: data.checkInCount, label: meta.label })}
            </p>
          </div>

          {data.lowData && (
            <div className="rounded-2xl p-4" style={{ background: 'hsl(var(--cream))', border: '1px solid var(--neutral-divider)' }}>
              <p className="text-[13px] leading-snug" style={{ color: INK_SOFT }}>
                {t('progress.wellbeingAreas.lowDataNote', { count: data.checkInCount })}
              </p>
            </div>
          )}

          {([
            [t('progress.wellbeingAreas.improving'), groups.improving],
            [t('progress.wellbeingAreas.needsAttention'), groups.attention],
            [t('progress.wellbeingAreas.stable'), groups.stable],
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
            {t('progress.wellbeingAreas.footNote')}
          </p>
          <p className="text-[12px] px-1" style={{ color: INK }}>
            {t('progress.wellbeingAreas.comparing', { label: meta.label, previousLabel: meta.previousLabel })}
          </p>
        </>
      )}
    </section>
  );
}
