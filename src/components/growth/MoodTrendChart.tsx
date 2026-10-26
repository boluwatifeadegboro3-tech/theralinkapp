import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceDot } from 'recharts';
import { format } from '@/lib/dateFormat';
import type { DayPoint } from '@/hooks/useProgressStory';

/**
 * Mood across the selected range as a soft area chart, with three plain
 * summary figures (average, highest, lowest) computed only from real logs.
 * `sessionDates` (completed therapy sessions, from useProgressStory) are
 * marked above their day's point so a mood dip/lift around a session is
 * visible at a glance, not just inferable from memory.
 */
export function MoodTrendChart({ daily, sessionDates = [] }: { daily: DayPoint[]; sessionDates?: string[] }) {
  const { t } = useTranslation('dashboard');

  const points = useMemo(
    () => daily.map((d) => ({ date: d.date, label: format(new Date(`${d.date}T00:00:00`), 'MMM d'), mood: d.value })),
    [daily],
  );
  const sessionDateSet = useMemo(() => new Set(sessionDates), [sessionDates]);
  const sessionMarkers = useMemo(
    () => points.filter((p) => sessionDateSet.has(p.date) && p.mood != null),
    [points, sessionDateSet],
  );
  const logged = points.map((p) => p.mood).filter((m): m is number => m != null);
  const tickInterval = Math.max(0, Math.ceil(points.length / 6) - 1);

  if (logged.length < 2) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border px-6 text-center text-sm text-muted-foreground">
        {t('growthPage.moodTrend.notEnoughData')}
      </div>
    );
  }

  const avg = Math.round((logged.reduce((a, b) => a + b, 0) / logged.length) * 10) / 10;
  const stats = [
    { label: 'Average', value: avg },
    { label: 'Highest', value: Math.max(...logged) },
    { label: 'Lowest', value: Math.min(...logged) },
  ];

  return (
    <div>
      <div className="mb-4 grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl bg-muted/50 px-3 py-2.5">
            <p className="text-[11px] text-muted-foreground">{s.label}</p>
            <p className="font-display text-lg leading-tight text-foreground">{s.value}<span className="text-xs text-muted-foreground"> /10</span></p>
          </div>
        ))}
      </div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="moodFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} interval={tickInterval} minTickGap={24} />
            <YAxis domain={[1, 10]} ticks={[1, 5, 10]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} width={24} />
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
            <Area type="monotone" dataKey="mood" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#moodFill)" connectNulls dot={{ r: 3, fill: 'hsl(var(--primary))', stroke: 'hsl(var(--card))', strokeWidth: 1.5 }} activeDot={{ r: 5 }} />
            {sessionMarkers.map((marker) => (
              <ReferenceDot
                key={marker.date}
                x={marker.label}
                y={marker.mood as number}
                r={5}
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                isFront
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      {sessionMarkers.length > 0 && (
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-primary" aria-hidden="true" />
          {t('growthPage.moodTrend.sessionDay')}
        </p>
      )}
    </div>
  );
}
