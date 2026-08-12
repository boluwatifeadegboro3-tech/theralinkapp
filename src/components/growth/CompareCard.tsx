import type { SnapshotItem } from '@/hooks/useJourneyData';

const INK = '#1a1a14';
const INK_SOFT = '#5a564e';
const MUTED = '#9e9889';
const CARD = { background: '#fff', border: '1px solid #ece9e0' };

const fmt = (n: number | null) => (n === null ? '—' : n.toFixed(1));

/**
 * Then vs now, in four columns. Periods with no check-ins show a dash rather
 * than a zero, so nobody reads an empty month as a bad month.
 */
export function CompareCard({ snapshots }: { snapshots: SnapshotItem[] }) {
  const usable = snapshots.filter((s) => s.checkIns > 0);
  if (usable.length < 2) return null;

  return (
    <div className="rounded-2xl p-5" style={CARD}>
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
        Compare
      </p>
      <p className="text-[13px] mt-1 leading-snug" style={{ color: INK_SOFT }}>
        Averages from your check-ins in each period.
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left" style={{ minWidth: 360 }}>
          <caption className="sr-only">Mood and stress averages by period</caption>
          <thead>
            <tr>
              <th scope="col" className="text-[11.5px] font-medium pb-2" style={{ color: MUTED }}>
                Period
              </th>
              <th scope="col" className="text-[11.5px] font-medium pb-2 text-right" style={{ color: MUTED }}>
                Mood
              </th>
              <th scope="col" className="text-[11.5px] font-medium pb-2 text-right" style={{ color: MUTED }}>
                Stress
              </th>
              <th scope="col" className="text-[11.5px] font-medium pb-2 text-right" style={{ color: MUTED }}>
                Check-ins
              </th>
            </tr>
          </thead>
          <tbody>
            {snapshots.map((s) => (
              <tr key={s.key} style={{ borderTop: '1px solid #f0ece3' }}>
                <th scope="row" className="text-[13px] font-medium py-2.5 pr-3" style={{ color: INK }}>
                  {s.label}
                </th>
                <td className="text-[13px] py-2.5 text-right tabular-nums" style={{ color: INK_SOFT }}>
                  {fmt(s.mood)}
                </td>
                <td className="text-[13px] py-2.5 text-right tabular-nums" style={{ color: INK_SOFT }}>
                  {fmt(s.stress)}
                </td>
                <td className="text-[13px] py-2.5 text-right tabular-nums" style={{ color: INK_SOFT }}>
                  {s.checkIns || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[12px] mt-3" style={{ color: MUTED }}>
        Mood is out of 10, higher is better. Stress is out of 10, lower is better.
      </p>
    </div>
  );
}
