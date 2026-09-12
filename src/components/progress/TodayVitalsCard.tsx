import { Link } from 'react-router-dom';
import { METRICS, bandFor, plainValue, type MetricKey } from '@/lib/scoreMeta';
import type { ProgressMetrics } from '@/hooks/useProgressMetrics';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

const KEYS: MetricKey[] = ['mood', 'sleep', 'energy', 'stress'];

function Cell({ metricKey, value }: { metricKey: MetricKey; value: number | null }) {
  const meta = METRICS[metricKey];
  const band = value != null ? bandFor(metricKey, value) : null;
  return (
    <div className="rounded-xl p-3.5" style={{ background: '#faf8f3', border: '1px solid #f0ece3' }}>
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
        {meta.label}
      </p>
      <p className="text-[22px] font-semibold leading-none mt-2" style={{ color: value == null ? MUTED : INK }}>
        {value == null ? '—' : value}
        {value != null && (
          <span className="text-[13px] font-normal" style={{ color: MUTED }}> /{meta.max}</span>
        )}
      </p>
      <p className="text-[12.5px] mt-1.5" style={{ color: band ? (band.good ? FOREST : '#a8563f') : INK_SOFT }}>
        {plainValue(metricKey, value)}
      </p>
      <p className="text-[11px] mt-1" style={{ color: MUTED }}>{meta.hint}</p>
    </div>
  );
}

/**
 * Today's four vitals. Every number carries a plain-English word and a
 * direction hint so nobody has to guess whether high is good.
 */
export function TodayVitalsCard({ today }: { today: ProgressMetrics['today'] }) {
  const loggedAnything = KEYS.some((k) => today[k as keyof typeof today] != null);
  return (
    <div className="rounded-2xl p-5" style={CARD}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
          Today's check-in
        </p>
        <Link to="/check-in" className="text-[12.5px] font-medium" style={{ color: FOREST }}>
          {loggedAnything ? 'Add more detail' : 'Check in'}
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2.5 mt-3">
        {KEYS.map((k) => (
          <Cell key={k} metricKey={k} value={today[k as keyof typeof today] ?? null} />
        ))}
      </div>

      {!loggedAnything && (
        <p className="text-[13px] mt-3 leading-snug" style={{ color: INK_SOFT }}>
          Nothing logged yet today. A two-minute check-in keeps the picture below accurate.
        </p>
      )}
    </div>
  );
}
