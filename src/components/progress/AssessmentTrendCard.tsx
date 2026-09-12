import { format, parseISO } from 'date-fns';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Link } from 'react-router-dom';
import { METRICS, bandFor, changePhrase } from '@/lib/scoreMeta';
import type { AssessmentSeries } from '@/hooks/useProgressMetrics';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

/** A clinical questionnaire over time, with its severity band spelled out. */
export function AssessmentTrendCard({ series }: { series: AssessmentSeries }) {
  const meta = METRICS[series.key];
  const band = series.current != null ? bandFor(series.key, series.current) : null;
  const points = series.points.map((p) => ({
    label: format(parseISO(p.date), 'd MMM'),
    value: p.value,
  }));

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
            {series.current ?? '—'}
            <span className="text-[13px] font-normal" style={{ color: MUTED }}> /{meta.max}</span>
          </p>
          {band && (
            <span
              className="inline-block mt-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-medium"
              style={{
                background: band.good ? '#eef6f1' : '#fbf3f0',
                color: band.good ? FOREST : '#a8563f',
              }}
            >
              {band.label}
            </span>
          )}
        </div>
      </div>

      {points.length >= 2 && (
        <div className="mt-3 h-28 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={points} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} minTickGap={28} />
              <YAxis domain={[meta.min, meta.max]} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} width={34} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #ece9e0', fontSize: 12, color: INK }} />
              <Line type="monotone" dataKey="value" stroke={FOREST} strokeWidth={2} dot={{ r: 2.5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className="text-[13px] mt-2 leading-snug" style={{ color: INK }}>
        {series.delta != null
          ? changePhrase(series.key, series.delta, 'your last one')
          : 'Take this again in a couple of weeks to see the direction of travel.'}
      </p>

      <Link to="/assessment" className="text-[12.5px] font-medium mt-2 inline-block" style={{ color: FOREST }}>
        Retake this questionnaire
      </Link>
      <p className="text-[11.5px] mt-2 leading-snug" style={{ color: INK_SOFT }}>
        A screening score, not a diagnosis. Your therapist can help you read it.
      </p>
    </div>
  );
}
