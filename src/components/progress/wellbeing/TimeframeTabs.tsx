import { TIMEFRAMES, timeframeMeta, type Timeframe } from '@/hooks/useWellbeingAreas';

const FOREST = 'hsl(var(--forest))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';

/** 7 days / 30 days / 90 days / 6 months — each with its own job. */
export function TimeframeTabs({
  value,
  onChange,
}: {
  value: Timeframe;
  onChange: (t: Timeframe) => void;
}) {
  const meta = timeframeMeta(value);
  return (
    <div>
      <div
        role="group"
        aria-label="Choose a timeframe"
        className="flex gap-1 rounded-full p-1"
        style={{ background: '#f2efe8', border: '1px solid #ece9e0' }}
      >
        {TIMEFRAMES.map((t) => {
          const active = t.key === value;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(t.key)}
              className="flex-1 rounded-full px-2 py-1.5 text-[12.5px] font-medium transition-colors"
              style={{
                background: active ? '#fff' : 'transparent',
                color: active ? FOREST : INK_SOFT,
                boxShadow: active ? '0 1px 2px rgba(26,26,20,0.08)' : 'none',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      <p className="text-[12px] mt-1.5 px-1" style={{ color: MUTED }}>
        {meta.label}: {meta.job}
      </p>
    </div>
  );
}
