import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FOREST_DEEP, INK_SOFT } from '../constants';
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
      <h2 className="font-display text-[26px] leading-tight mb-6" style={{ color: FOREST_DEEP }}>
        {t('checkInFlow.vitals.heading')}
      </h2>
      <div className="space-y-6">
        <PickRow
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
