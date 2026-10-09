import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from '@/lib/dateFormat';
import type { DayPoint } from '@/hooks/useProgressStory';

/**
 * The actual "see your progress" visual — a real line, not an abstract grid
 * of colored squares. Shows mood (the one dimension logged on nearly every
 * check-in) across the selected range so a trend is immediately legible.
 * Follows this app's existing chart conventions (AssessmentTrendChart):
 * recharts LineChart, primary-colored line, app-styled tooltip, no second
 * axis, thin recessive gridless frame.
 */
export function MoodTrendChart({ daily }: { daily: DayPoint[] }) {
  const { t } = useTranslation('dashboard');

  const points = useMemo(
    () => daily.map((d) => ({
      date: d.date,
      label: format(new Date(`${d.date}T00:00:00`), 'MMM d'),
      mood: d.value,
    })),
    [daily],
  );
  const loggedCount = points.filter((p) => p.mood != null).length;

  // Thin the x-axis ticks so labels never overlap, regardless of range length.
  const tickInterval = Math.max(0, Math.ceil(points.length / 6) - 1);

  if (loggedCount < 2) {
    return (
      <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
        {t('growthPage.moodTrend.notEnoughData')}
      </div>
    );
  }

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            tickLine={false}
            axisLine={false}
            interval={tickInterval}
            minTickGap={24}
          />
          <YAxis domain={[1, 10]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} width={24} ticks={[1, 5.5, 10]} />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const point = payload[0].payload as { label: string; mood: number | null };
              if (point.mood == null) return null;
              return (
                <div className="rounded-lg border bg-background p-2.5 text-xs shadow-lg">
                  <p className="font-medium">{point.label}</p>
                  <p className="text-muted-foreground">{t('growthPage.moodTrend.tooltip', { score: point.mood })}</p>
                </div>
              );
            }}
          />
          <Line
            type="monotone"
            dataKey="mood"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            dot={(props: { cx?: number; cy?: number; payload?: { mood: number | null }; index?: number }) => {
              const { cx, cy, payload, index } = props;
              if (payload?.mood == null || cx == null || cy == null) return <g key={index} />;
              return <circle key={index} cx={cx} cy={cy} r={3.5} fill="hsl(var(--primary))" stroke="hsl(var(--card))" strokeWidth={1.5} />;
            }}
            activeDot={{ r: 4 }}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
