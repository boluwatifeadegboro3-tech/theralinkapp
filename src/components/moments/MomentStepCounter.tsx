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
    <div className="mb-5 text-center" role="group" aria-label={label}>
      <p className="text-[12px] mb-2.5" style={{ color, letterSpacing: '0.04em' }}>{label}</p>
      <div className="mx-auto flex h-1.5 w-36 gap-1.5" aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className="h-1.5 flex-1 rounded-full transition-colors duration-500 motion-reduce:transition-none"
            style={{ background: i < step ? fillColor : trackColor }}
          />
        ))}
      </div>
    </div>
  );
}
