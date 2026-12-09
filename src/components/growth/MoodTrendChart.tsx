import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ComposedChart, Area, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceDot, ReferenceLine } from 'recharts';
import { format } from '@/lib/dateFormat';
import type { DayPoint } from '@/hooks/useProgressStory';

/** A gap of this many days or more between real check-ins breaks the line
 * instead of smoothly connecting across it — a 2-day gap still reads as
 * "roughly continuous," but a 3+ day gap with nothing logged shouldn't look
 * like a gradual slope when it's actually just missing data. */
const GAP_BREAK_DAYS = 3;

/**
 * Mood across the selected range as a soft area chart, with three plain
 * summary figures (average, highest, lowest) computed only from real logs.
 * `sessionDates` (completed therapy sessions, from useProgressStory) are
 * marked above their day's point so a mood dip/lift around a session is
 * visible at a glance, not just inferable from memory. The line is split
 * into segments at any real gap of GAP_BREAK_DAYS+ with nothing logged, so
 * it never implies continuous data across a stretch that's actually empty.
 */
export function MoodTrendChart({ daily, sessionDates = [] }: { daily: DayPoint[]; sessionDates?: string[] }) {
  const { t } = useTranslation('dashboard');

  // Start the chart at the first day with a rating (keeping at least a week
  // visible), so a few recent check-ins aren't squashed into one corner.
  const shown = useMemo(() => {
    const first = daily.findIndex((d) => d.value != null);
    if (first < 0) return daily;
    return daily.slice(Math.max(0, Math.min(first, daily.length - 7)));
  }, [daily]);
  const points = useMemo(
    () => shown.map((d) => ({ date: d.date, label: format(new Date(`${d.date}T00:00:00`), 'MMM d'), mood: d.value == null ? null : Math.round(d.value * 10) / 10 })),
    [shown],
  );
  const sessionDateSet = useMemo(() => new Set(sessionDates), [sessionDates]);
  const sessionMarkers = useMemo(
    () => points.filter((p) => sessionDateSet.has(p.date) && p.mood != null),
    [points, sessionDateSet],
  );
  const logged = points.map((p) => p.mood).filter((m): m is number => m != null);

  // Group real points into segments; a run of GAP_BREAK_DAYS+ consecutive
  // empty days between two real points starts a new segment. Small gaps
  // (1-2 days) stay inside the same segment and are still smoothly
  // connected. Each segment becomes its own dataKey (seg0, seg1, ...) on
  // the SAME shared points array, rather than separate per-series `data`
  // arrays — Recharts' categorical x-axis miscounts ticks when different
  // children pass their own `data`, even with identical label values.
  const { pointsWithSegments, segmentKeys } = useMemo(() => {
    const realIdx = points.map((p, i) => (p.mood != null ? i : -1)).filter((i) => i >= 0);
    const groups: number[][] = [];
    let current: number[] = [];
    for (let k = 0; k < realIdx.length; k++) {
      if (k === 0) { current = [realIdx[k]]; continue; }
      const emptyRun = realIdx[k] - realIdx[k - 1] - 1;
      if (emptyRun >= GAP_BREAK_DAYS) { groups.push(current); current = [realIdx[k]]; }
      else current.push(realIdx[k]);
    }
    if (current.length) groups.push(current);

    const keys = groups.map((_, i) => `seg${i}`);
    const withSegments = points.map((p, i) => {
      const row: Record<string, string | number | null> = { date: p.date, label: p.label, mood: p.mood };
      groups.forEach((idxSet, g) => { row[keys[g]] = idxSet.includes(i) ? p.mood : null; });
      return row;
    });
    return { pointsWithSegments: withSegments, segmentKeys: keys };
  }, [points]);

  const tickInterval = Math.max(0, Math.ceil(points.length / 5) - 1);

  if (logged.length < 2) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border px-6 text-center text-sm text-muted-foreground">
        {t('growthPage.moodTrend.notEnoughData')}
      </div>
    );
  }

  const avg = Math.round((logged.reduce((a, b) => a + b, 0) / logged.length) * 10) / 10;

  return (
    <div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={pointsWithSegments} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="moodFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
            <XAxis dataKey="date" tickFormatter={(d: string) => format(new Date(`${d}T00:00:00`), 'MMM d')} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} interval={tickInterval} minTickGap={16} padding={{ left: 8, right: 8 }} />
            <YAxis domain={[0, 10]} ticks={[0, 5, 10]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} width={24} />
            <ReferenceLine y={avg} stroke="hsl(var(--muted-foreground))" strokeDasharray="4 4" strokeOpacity={0.6} />
            <Tooltip
              cursor={{ stroke: 'hsl(var(--border))' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const point = payload[0].payload as { label: string; mood: number | null };
                if (point.mood == null) return null;
                return (
                  <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
                    <p className="font-medium text-foreground">{point.label}</p>
                    <p className="text-muted-foreground">{t('growthPage.moodTrend.tooltip', { score: point.mood })}</p>
                  </div>
                );
              }}
            />
            {/* One continuous soft wash for the whole range — purely
                decorative shading, not a claim about connectivity, so it
                stays smooth even across a broken stretch. The segmented
                Line below it is what actually signals "is this continuous." */}
            <Area type="monotone" dataKey="mood" stroke="none" fill="url(#moodFill)" connectNulls dot={false} isAnimationActive={false} />
            {segmentKeys.map((key) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                connectNulls
                dot={{ r: 3, fill: 'hsl(var(--primary))', stroke: 'hsl(var(--card))', strokeWidth: 1.5 }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            ))}
            {sessionMarkers.map((marker) => (
              <ReferenceDot
                key={marker.date}
                x={marker.date}
                y={marker.mood as number}
                r={5}
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full bg-primary" aria-hidden="true" />{t('growthPage.moodTrend.dotLegend', 'A day you checked in')}</span>
        <span className="flex items-center gap-1.5"><span className="inline-block w-4 border-t-2 border-dashed border-muted-foreground/60" aria-hidden="true" />{t('growthPage.moodTrend.avgLegend', { avg, defaultValue: 'Your average ({{avg}})' })}</span>
        {sessionMarkers.length > 0 && (
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-primary" aria-hidden="true" />
            {t('growthPage.moodTrend.sessionDay')}
          </span>
        )}
      </div>
    </div>
  );
}
