import { useTranslation } from 'react-i18next';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

interface Props {
  start: number | null;
  now: number | null;
  faster: number | null;
}

/**
 * How long a hard moment takes to settle, then versus now. Only rendered when
 * there are enough completed hard-moment sessions to say something honest.
 */
export function RecoveryCard({ start, now, faster }: Props) {
  const { t } = useTranslation('dashboard');
  if (start === null || now === null) return null;

  return (
    <div className="rounded-2xl p-5" style={CARD}>
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
        {t('progress.recovery.title')}
      </p>
      <p className="text-[13px] mt-1 leading-snug" style={{ color: INK_SOFT }}>
        {t('progress.recovery.subtitle')}
      </p>

      <div className="grid grid-cols-2 gap-3 mt-4">
        <div className="rounded-xl p-3.5" style={{ background: 'hsl(var(--cream))' }}>
          <p className="text-[11.5px]" style={{ color: MUTED }}>
            {t('progress.recovery.whenStarted')}
          </p>
          <p className="text-[22px] font-semibold mt-0.5" style={{ color: INK }}>
            {t('progress.recovery.minutes', { count: start })}
          </p>
        </div>
        <div className="rounded-xl p-3.5" style={{ background: 'var(--positive-bg)' }}>
          <p className="text-[11.5px]" style={{ color: '#4a7a63' }}>
            {t('progress.recovery.now')}
          </p>
          <p className="text-[22px] font-semibold mt-0.5" style={{ color: FOREST }}>
            {t('progress.recovery.minutes', { count: now })}
          </p>
        </div>
      </div>

      <p className="text-[13.5px] mt-3 leading-snug" style={{ color: INK }}>
        {faster !== null && faster > 5
          ? t('progress.recovery.faster', { percent: faster })
          : faster !== null && faster < -5
            ? t('progress.recovery.longer')
            : t('progress.recovery.steady')}
      </p>
    </div>
  );
}
