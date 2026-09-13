import { useTranslation } from 'react-i18next';
import type { WheelPoint } from '@/hooks/useJourneyData';

const FOREST = 'hsl(var(--forest))';
const SAGE = 'hsl(var(--sage-soft))';

/**
 * Wellbeing wheel. A radar showing where each area sits today, with a faint
 * outline of where the person started so growth is visible at a glance.
 */
export function WellbeingWheel({ points }: { points: WheelPoint[] }) {
  const { t } = useTranslation('dashboard');
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 42;
  const n = Math.max(3, points.length);

  const coord = (i: number, value: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const rad = (Math.max(4, value) / 100) * r;
    return [cx + Math.cos(angle) * rad, cy + Math.sin(angle) * rad];
  };

  const toPath = (key: 'now' | 'start') =>
    points
      .map((p, i) => {
        const [x, y] = coord(i, p[key]);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ') + ' Z';

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={t('progress.wheel.ariaLabel')}>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <circle key={f} cx={cx} cy={cy} r={r * f} fill="none" stroke="#e5e0d5" strokeWidth="1" />
        ))}
        {points.map((p, i) => {
          const [x, y] = coord(i, 100);
          return <line key={p.key} x1={cx} y1={cy} x2={x} y2={y} stroke="#ece7dc" strokeWidth="1" />;
        })}
        <path d={toPath('start')} fill="none" stroke={SAGE} strokeWidth="1.5" strokeDasharray="4 4" opacity="0.7" />
        <path d={toPath('now')} fill={FOREST} fillOpacity="0.16" stroke={FOREST} strokeWidth="2" />
        {points.map((p, i) => {
          const [x, y] = coord(i, 112);
          return (
            <text
              key={`l-${p.key}`}
              x={x}
              y={y}
              textAnchor={x > cx + 6 ? 'start' : x < cx - 6 ? 'end' : 'middle'}
              dominantBaseline="middle"
              fontSize="9.5"
              fill="#5a564e"
            >
              {p.label}
            </text>
          );
        })}
      </svg>
      <div className="flex items-center gap-4 mt-2 text-[11px]" style={{ color: '#5a564e' }}>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-0.5" style={{ background: FOREST }} /> {t('progress.wheel.today')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 border-t border-dashed" style={{ borderColor: SAGE }} /> {t('progress.wheel.whenYouStarted')}
        </span>
      </div>
      <p className="text-[10.5px] mt-1 text-center" style={{ color: 'var(--neutral-caption)' }}>
        {t('progress.wheel.caption')}
      </p>
    </div>
  );
}
