import { useTranslation } from 'react-i18next';
import { timeframeList, timeframeMeta, type Timeframe } from '@/hooks/useWellbeingAreas';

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
  const { t } = useTranslation('dashboard');
  const meta = timeframeMeta(t, value);
  return (
    <div>
      <div
        role="group"
        aria-label={t('progress.timeframes.choose')}
        className="flex gap-1 rounded-full p-1"
        style={{ background: '#f2efe8', border: '1px solid var(--neutral-divider)' }}
      >
        {timeframeList(t).map((tf) => {
          const active = tf.key === value;
          return (
            <button
              key={tf.key}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(tf.key)}
              className="flex-1 rounded-full px-2 py-1.5 text-[12.5px] font-medium transition-colors"
              style={{
                background: active ? 'hsl(var(--card))' : 'transparent',
                color: active ? FOREST : INK_SOFT,
                boxShadow: active ? '0 1px 2px rgba(26,26,20,0.08)' : 'none',
              }}
            >
              {tf.label}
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
