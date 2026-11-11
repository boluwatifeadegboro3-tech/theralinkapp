import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FOREST, FOREST_DEEP, INK_SOFT } from '../constants';
import { ContinueButton, PickRow } from './shared';

// --- Step: vitals (wellbeing, energy, sleep, stress) ---------------------
export function StepVitals({ wellbeing, setWellbeing, energy, setEnergy, sleep, setSleep, stress, setStress, askSleep, onContinue, saving }: {
  wellbeing: number | null;
  setWellbeing: (v: number) => void;
  energy: number | null;
  setEnergy: (v: number) => void;
  sleep: number | null;
  setSleep: (v: number) => void;
  stress: number | null;
  setStress: (v: number) => void;
  askSleep: boolean;
  onContinue: () => void;
  saving?: boolean;
}) {
  const { t } = useTranslation('dashboard');
  return (
    <div>
      <div className="text-center">
        <p className="text-[12px] font-semibold uppercase tracking-[0.22em]" style={{ color: FOREST }}>
          {t('checkInFlow.vitals.eyebrow', 'Daily check-in')}
        </p>
        <h2 className="mt-3 font-display text-[34px] leading-[1.15]" style={{ color: FOREST_DEEP }}>
          {t('checkInFlow.vitals.heading')}
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-[15px]" style={{ color: INK_SOFT }}>
          {t('checkInFlow.vitals.honest', 'Be honest with yourself. There is no right or wrong answer.')}
        </p>
      </div>
      <div className="mt-8 space-y-7">
        <ScaleTrack
          label={t('checkInFlow.vitals.overallLabel')}
          options={t('checkInFlow.vitals.overallOptions', { returnObjects: true }) as string[]}
          value={wellbeing}
          onChange={setWellbeing}
        />
        <PickRow
          label={t('checkInFlow.vitals.energyLabel')}
          options={t('checkInFlow.vitals.energyOptions', { returnObjects: true }) as string[]}
          value={energy}
          onChange={setEnergy}
        />
        <PickRow
          label={t('checkInFlow.vitals.stressLabel')}
          options={t('checkInFlow.vitals.stressOptions', { returnObjects: true }) as string[]}
          value={stress}
          onChange={setStress}
        />
        <AnimatePresence initial={false}>
          {askSleep && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              style={{ overflow: 'hidden' }}
            >
              <PickRow
                label={t('checkInFlow.vitals.sleepLabel')}
                options={t('checkInFlow.vitals.sleepOptions', { returnObjects: true }) as string[]}
                value={sleep}
                onChange={setSleep}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {wellbeing === null && (
        <p className="mt-6 text-center text-[12.5px]" style={{ color: INK_SOFT }}>
          {t('checkInFlow.vitals.needOverall', 'Pick how you are doing to carry on.')}
        </p>
      )}
      <ContinueButton onClick={onContinue} disabled={wellbeing === null} loading={saving} />
    </div>
  );
}

// --- Slider-style track for the main "how are you" answer ---------------
// Looks like the approved slider but keeps one button per answer, so the
// saved values stay exactly the same and every stop works by tap or keyboard.
function ScaleTrack({ label, options, value, onChange }: {
  label: string;
  options: string[];
  value: number | null;
  onChange: (v: number) => void;
}) {
  const n = options.length;
  const pct = value === null ? 0 : ((value - 1) / Math.max(1, n - 1)) * 100;
  return (
    <div role="group" aria-label={label}>
      <p className="sr-only">{label}</p>
      <div className="relative mx-3 h-10">
        <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 rounded-full bg-muted" />
        <div
          className="absolute left-0 top-1/2 h-3 -translate-y-1/2 rounded-full bg-primary/35 transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
        {options.map((opt, i) => {
          const v = i + 1;
          const active = value === v;
          const left = (i / Math.max(1, n - 1)) * 100;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(v)}
              aria-pressed={active}
              aria-label={opt}
              className="absolute top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{ left: `${left}%` }}
            >
              <span
                className={`block rounded-full transition-all duration-300 ${active ? 'h-9 w-9 bg-forest shadow-[0_4px_14px_-4px_hsl(var(--forest)/0.6)]' : 'h-2.5 w-2.5 bg-foreground/20'}`}
              />
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between px-1 text-[13px]" style={{ color: INK_SOFT }}>
        <span>{options[0]}</span>
        <span>{options[n - 1]}</span>
      </div>
      <p className="mt-3 h-6 text-center font-display text-[18px]" style={{ color: FOREST_DEEP }} aria-live="polite">
        {value !== null ? options[value - 1] : ''}
      </p>
    </div>
  );
}
