import type { ProgressRange } from '@/hooks/useProgressMetrics';

const FOREST = 'hsl(var(--forest))';
const INK_SOFT = 'hsl(var(--ink-soft))';

const OPTIONS: { key: ProgressRange; label: string }[] = [
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
];

/** Week / Month / Year switcher used across the Progress page. */
export function RangeTabs({
  value,
  onChange,
}: {
  value: ProgressRange;
  onChange: (r: ProgressRange) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Choose a time range"
      className="flex gap-1 rounded-full p-1"
      style={{ background: '#f2efe8', border: '1px solid #ece9e0' }}
    >
      {OPTIONS.map((o) => {
        const active = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.key)}
            className="flex-1 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors"
            style={{
              background: active ? '#fff' : 'transparent',
              color: active ? FOREST : INK_SOFT,
              boxShadow: active ? '0 1px 2px rgba(26,26,20,0.08)' : 'none',
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
