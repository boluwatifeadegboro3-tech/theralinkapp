import { useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { METRICS, changePhrase, type MetricKey } from '@/lib/scoreMeta';
import type { MetricSeries } from '@/hooks/useProgressMetrics';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';
const CLAY = '#a8563f';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

const COLORS: Record<string, string> = {
  mood: FOREST,
  sleep: '#3d6f8e',
  energy: '#b08430',
  stress: CLAY,
};

/**
 * One metric over the chosen range with its average, direction hint and a
 * plain-English comparison against the previous period.
 */
export function MetricTrendCard({
  series,
  previousLabel,
}: {
  series: MetricSeries;
  previousLabel: string;
}) {
  const meta = METRICS[series.key as MetricKey];
  const color = COLORS[series.key] ?? FOREST;

  const points = useMemo(
    () =>
      series.points.map((p) => ({
        label: format(parseISO(p.date), 'd MMM'),
        value: p.value,
      })),
    [series.points],
  );

  return (
    <div className="rounded-2xl p-5" style={CARD}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
            {meta.label}
          </p>
          <p className="text-[11px] mt-0.5" style={{ color: MUTED }}>{meta.hint}</p>
        </div>
        <div className="text-right">
          <p className="text-[22px] font-semibold leading-none" style={{ color: INK }}>
            {series.average ?? '—'}
            <span className="text-[13px] font-normal" style={{ color: MUTED }}> avg</span>
          </p>
        </div>
      </div>

      {points.length < 2 ? (
        <p className="text-[13px] py-6 leading-relaxed" style={{ color: INK_SOFT }}>
          Two or more check-ins in this range will draw the line here.
        </p>
      ) : (
        <div className="mt-3 h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
              <defs>
                <linearGradient id={`fill-${series.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.26} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#f0ece3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: MUTED }}
                axisLine={false}
                tickLine={false}
                minTickGap={28}
              />
              <YAxis
                domain={[meta.min, meta.max]}
                tick={{ fontSize: 10, fill: MUTED }}
                axisLine={false}
                tickLine={false}
                width={34}
              />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #ece9e0', fontSize: 12, color: INK }}
                formatter={(v: any) => [v, meta.label]}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                fill={`url(#fill-${series.key})`}
                connectNulls
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {series.delta != null && (
        <p className="text-[13px] mt-2 leading-snug" style={{ color: INK }}>
          {changePhrase(series.key as MetricKey, series.delta, previousLabel)}
        </p>
      )}
    </div>
  );
}
