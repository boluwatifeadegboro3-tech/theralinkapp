import { useMemo, useState } from 'react';
import { format, parseISO, subDays } from 'date-fns';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DailyPoint } from '@/hooks/useJourneyData';

const INK = '#1a1a14';
const INK_SOFT = '#5a564e';
const MUTED = '#9e9889';
const FOREST = '#2d6a4e';
const CLAY = '#a8563f';
const CARD = { background: '#fff', border: '1px solid #ece9e0' };

export type RangeKey = '7' | '30' | '90' | 'all';

const RANGES: { key: RangeKey; label: string }[] = [
  { key: '7', label: '7 days' },
  { key: '30', label: '30 days' },
  { key: '90', label: '90 days' },
  { key: 'all', label: 'All time' },
];

/**
 * Mood and stress over a chosen window. The range selector is deliberately
 * simple: people want "the last week" or "since I started", nothing finer.
 */
export function ProgressTrendCard({ daily }: { daily: DailyPoint[] }) {
  const [range, setRange] = useState<RangeKey>('30');

  const points = useMemo(() => {
    const rows =
      range === 'all'
        ? daily
        : daily.filter((d) => parseISO(d.date) >= subDays(new Date(), Number(range)));
    return rows.map((d) => ({
      date: d.date,
      label: format(parseISO(d.date), 'd MMM'),
      mood: d.mood === null ? null : Number(d.mood.toFixed(1)),
      stress: d.stress === null ? null : Number(d.stress.toFixed(1)),
    }));
  }, [daily, range]);

  const summary = useMemo(() => {
    const moods = points.map((p) => p.mood).filter((m): m is number => m !== null);
    if (moods.length < 2) return null;
    const half = Math.floor(moods.length / 2);
    const first = moods.slice(0, half).reduce((a, b) => a + b, 0) / Math.max(1, half);
    const last = moods.slice(half).reduce((a, b) => a + b, 0) / Math.max(1, moods.length - half);
    const diff = last - first;
    if (Math.abs(diff) < 0.3) return 'Your mood has been fairly steady across this stretch.';
    return diff > 0
      ? 'Your mood has been lifting across this stretch.'
      : 'Your mood has dipped across this stretch. Worth being gentle with yourself.';
  }, [points]);

  return (
    <div className="rounded-2xl p-5" style={CARD}>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
          Mood and stress over time
        </p>
        <div role="group" aria-label="Choose a time range" className="flex gap-1">
          {RANGES.map((r) => {
            const active = r.key === range;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => setRange(r.key)}
                aria-pressed={active}
                className="rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors"
                style={{
                  background: active ? '#eef6f1' : 'hsl(var(--cream))',
                  color: active ? FOREST : INK_SOFT,
                  border: `1px solid ${active ? '#c8e0d4' : '#ece9e0'}`,
                }}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      {points.length < 2 ? (
        <p className="text-[13px] py-8 text-center leading-relaxed" style={{ color: INK_SOFT }}>
          Not enough check-ins in this window yet. Pick a longer range, or check in again tomorrow.
        </p>
      ) : (
        <>
          <div className="mt-4 h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 6, right: 6, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="moodFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={FOREST} stopOpacity={0.28} />
                    <stop offset="100%" stopColor={FOREST} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#f0ece3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: MUTED }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={24}
                />
                <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #ece9e0',
                    fontSize: 12,
                    color: INK,
                  }}
                  formatter={(value: any, name: any) => [value, name === 'mood' ? 'Mood' : 'Stress']}
                />
                <Area
                  type="monotone"
                  dataKey="mood"
                  stroke={FOREST}
                  strokeWidth={2}
                  fill="url(#moodFill)"
                  connectNulls
                />
                <Area
                  type="monotone"
                  dataKey="stress"
                  stroke={CLAY}
                  strokeWidth={1.5}
                  fill="none"
                  strokeDasharray="4 4"
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-4 mt-2">
            <span className="flex items-center gap-1.5 text-[12px]" style={{ color: INK_SOFT }}>
              <span className="h-0.5 w-4 rounded-full" style={{ background: FOREST }} /> Mood
            </span>
            <span className="flex items-center gap-1.5 text-[12px]" style={{ color: INK_SOFT }}>
              <span className="h-0.5 w-4 rounded-full" style={{ background: CLAY }} /> Stress
            </span>
          </div>
          {summary && (
            <p className="text-[13px] mt-2 leading-snug" style={{ color: INK }}>
              {summary}
            </p>
          )}
        </>
      )}
    </div>
  );
}
