import { useTranslation } from 'react-i18next';

interface MomentStepCounterProps {
  step: number;
  total: number;
  color: string;
  trackColor: string;
  fillColor: string;
}

/** Small "Step 2 of 3" label with a thin bar, so people know how far through a moment they are. */
export function MomentStepCounter({ step, total, color, trackColor, fillColor }: MomentStepCounterProps) {
  const { t } = useTranslation('moments');
  const label = t('chrome.stepOf', { n: step, total, defaultValue: 'Step {{n}} of {{total}}' });
  return (
    <div className="mb-4" role="group" aria-label={label}>
      <p className="text-[11px] uppercase mb-1.5" style={{ color, letterSpacing: '2px' }}>{label}</p>
      <div className="h-1 w-full rounded-full overflow-hidden" style={{ background: trackColor }} aria-hidden>
        <div
          className="h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${(step / total) * 100}%`, background: fillColor }}
        />
      </div>
    </div>
  );
}
