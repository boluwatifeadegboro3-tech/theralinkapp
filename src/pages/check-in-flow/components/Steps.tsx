import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BODY_ZONES, CONTEXT_OPTIONS_GOOD, CONTEXT_OPTIONS_HARD, CARD_BORDER, DURATION_OPTIONS,
  FOREST_DEEP, FUNCTIONING_AREAS, HELP_OPTIONS, INK, INK_SOFT, MANAGEABILITY_OPTIONS, MOOD_WORDS,
  SAGE, SAGE_PALE, WHITE, type AdaptiveFollowUp,
} from '../constants';
import { moodWordLabel, optionLabel } from '../logic';
import { BodyOutline } from './BodyOutline';
import { ContinueButton, MultiOptionList, OptionList, PickRow, TextWithVoice } from './shared';

// --- Step 1 --------------------------------------------------------------
export function Step1({ question, value, onChange, onVoiceFilled, onContinue }: {
  question: string;
  value: string;
  onChange: (s: string) => void;
  onVoiceFilled: (s: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  return (
    <div className="space-y-8 text-center">
      <h1
        className="italic px-2"
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          color: FOREST_DEEP,
          fontSize: 22,
          lineHeight: 1.35,
        }}
      >
        {question}
      </h1>
      <div className="text-left">
        <TextWithVoice
          value={value}
          onChange={onChange}
          onVoiceFilled={onVoiceFilled}
          placeholder={t('checkInFlow.step1.placeholder')}
          rows={5}
          onSubmit={onContinue}
        />
      </div>
      <div className="flex justify-center">
        <ContinueButton onClick={onContinue} />
      </div>
    </div>
  );
}

// --- Step 2 --------------------------------------------------------------
export function Step2({
  selected, words, suggested, onToggle, showCustom, setShowCustom, custom, setCustom, onContinue,
}: {
  selected: string[];
  words?: string[];
  suggested?: string[];
  onToggle: (w: string) => void;
  showCustom: boolean;
  setShowCustom: (b: boolean) => void;
  custom: string;
  setCustom: (s: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const canContinue = selected.length > 0 || custom.trim().length > 0;
  const options = words && words.length ? words : MOOD_WORDS;
  return (
    <div className="space-y-8 text-center">
      <h1 className="italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: FOREST_DEEP, fontSize: 22 }}>
        {t('checkInFlow.step2.heading')}
      </h1>
      <p className="text-[13px]" style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}>
        {t('checkInFlow.step2.helper')}
      </p>

      <div className="flex flex-wrap justify-center gap-2">
        {options.map((w) => {

          const isOn = selected.includes(w);
          const isSuggested = suggested?.includes(w);
          return (
            <button
              key={w}
              onClick={() => onToggle(w)}
              className="px-4 py-2 rounded-full text-[14px] transition-colors"
              style={{
                background: isOn ? SAGE_PALE : WHITE,
                border: `1px solid ${isOn ? SAGE : isSuggested ? `${SAGE}88` : CARD_BORDER}`,
                color: isOn ? FOREST_DEEP : INK_SOFT,
                fontFamily: "'Outfit', sans-serif",
              }}
            >
              {isOn ? '✓ ' : isSuggested ? '• ' : ''}{moodWordLabel(t, w)}
            </button>
          );
        })}
      </div>

      {!showCustom ? (
        <button
          onClick={() => setShowCustom(true)}
          className="text-[13px] underline-offset-4 hover:underline"
          style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}
        >
          {t('checkInFlow.step2.showCustom')}
        </button>
      ) : (
        <div className="max-w-sm mx-auto">
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder={t('checkInFlow.step2.customPlaceholder')}
            className="w-full px-4 py-3 rounded-full border text-center"
            style={{
              background: WHITE,
              borderColor: `${SAGE}55`,
              color: INK,
              fontFamily: "'Outfit', sans-serif",
              fontSize: 14,
            }}
          />
        </div>
      )}

      <div className="flex justify-center">
        <ContinueButton onClick={onContinue} disabled={!canContinue} />
      </div>
    </div>
  );
}

// --- Step 3 --------------------------------------------------------------
export function Step3({ selected, onToggle, onContinue }: {
  selected: string[];
  onToggle: (id: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const activePrompt = useMemo(() => {
    const last = selected[selected.length - 1];
    const zone = BODY_ZONES.find((z) => z.id === last);
    return zone ? t(`checkInFlow.bodyZones.${zone.id}`) : t('checkInFlow.step3.defaultPrompt');
  }, [selected, t]);

  return (
    <div className="space-y-8 text-center">
      <h1 className="italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: FOREST_DEEP, fontSize: 22 }}>
        {t('checkInFlow.step3.heading')}
      </h1>

      <div className="flex justify-center">
        <BodyOutline selected={selected} onToggle={onToggle} />
      </div>

      <p className="italic px-6" style={{ fontFamily: "'Cormorant Garamond', serif", color: INK_SOFT, fontSize: 16 }}>
        {activePrompt}
      </p>

      <div className="flex justify-center">
        <ContinueButton onClick={onContinue} />
      </div>
    </div>
  );
}

// --- Step 4 --------------------------------------------------------------
export function Step4({ stem, value, onChange, onVoiceFilled, onContinue }: {
  stem: string;
  value: string;
  onChange: (s: string) => void;
  onVoiceFilled: (s: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  return (
    <div className="space-y-8 text-center">
      <h1 className="italic px-2" style={{ fontFamily: "'Cormorant Garamond', serif", color: FOREST_DEEP, fontSize: 22 }}>
        {stem}
      </h1>
      <div className="text-left">
        <TextWithVoice
          value={value}
          onChange={onChange}
          onVoiceFilled={onVoiceFilled}
          placeholder={t('checkInFlow.step4.placeholder')}
          rows={3}
          onSubmit={onContinue}
        />
      </div>
      <div className="flex justify-center">
        <ContinueButton onClick={onContinue} />
      </div>
    </div>
  );
}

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

// --- AI-generated adaptive follow-up overlay -----------------------------
// Rendering logic modeled on TheraPulseCard's follow-up controls: scale ->
// numbered buttons, chips/buttons -> pills, always with a "something else"
// escape hatch so the user isn't boxed into the offered options.
export function AdaptiveFollowUpOverlay({ loading, followUp, onAnswer }: {
  loading: boolean;
  followUp: AdaptiveFollowUp | null;
  onAnswer: (answerLabel: string | null) => void;
}) {
  const { t } = useTranslation('dashboard');
  if (loading) {
    return (
      <div className="py-10 text-center">
        <p className="text-[14px] italic" style={{ color: INK_SOFT }}>{t('checkInFlow.adaptiveFollowUp.thinking')}</p>
      </div>
    );
  }
  if (!followUp) return null;
  return (
    <div>
      <h2 className="font-display text-[24px] leading-tight mb-6" style={{ color: FOREST_DEEP }}>
        {followUp.text}
      </h2>
      {followUp.kind === 'scale' && followUp.scale ? (
        <div className="grid grid-cols-5 gap-1.5 mb-4">
          {Array.from({ length: followUp.scale.max - followUp.scale.min + 1 }, (_, i) => followUp.scale!.min + i).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onAnswer(String(v))}
              className="rounded-xl py-3 text-[14px] transition-colors"
              style={{ border: `1px solid ${CARD_BORDER}`, color: INK }}
            >
              {v}
            </button>
          ))}
        </div>
      ) : (
        <div className="grid gap-2 mb-4">
          {(followUp.options ?? []).map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => onAnswer(opt.label)}
              className="rounded-xl px-4 py-3.5 text-[14px] text-left transition-colors"
              style={{ border: `1px solid ${CARD_BORDER}`, color: INK }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={() => onAnswer(null)}
        className="text-[13px] underline"
        style={{ color: INK_SOFT }}
      >
        {t('checkInFlow.adaptiveFollowUp.skip')}
      </button>
    </div>
  );
}

// --- Step: functioning impact (category 6) — "how is this affecting your
// life," not just "how do you feel." Only asks about 2-3 areas, picked
// contextually by pickFunctioningAreas, never all of them.
export function StepFunctioning({ areas, values, onChange, onContinue }: {
  areas: string[];
  values: Record<string, number>;
  onChange: (areaId: string, v: number) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const labelFor = (id: string) => {
    const area = FUNCTIONING_AREAS.find((a) => a.id === id);
    return area ? optionLabel(t, area.label) : id;
  };
  const scale = t('checkInFlow.functioning.scale', { returnObjects: true }) as string[];
  return (
    <div>
      <h2 className="font-display text-[26px] leading-tight mb-2" style={{ color: FOREST_DEEP }}>
        {t('checkInFlow.functioning.heading')}
      </h2>
      <p className="text-[13px] mb-6" style={{ color: INK_SOFT }}>
        {t('checkInFlow.functioning.helper')}
      </p>
      <div className="space-y-6">
        {areas.map((id) => (
          <PickRow
            key={id}
            label={labelFor(id)}
            options={scale}
            value={values[id] ?? null}
            onChange={(v) => onChange(id, v)}
          />
        ))}
      </div>
      <ContinueButton onClick={onContinue} />
    </div>
  );
}

// --- Step: how long, and how manageable ----------------------------------
export function StepFollowUp({ duration, setDuration, manageability, setManageability, onContinue }: {
  duration: string | null;
  setDuration: (v: string) => void;
  manageability: string | null;
  setManageability: (v: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const labelFor = (opt: string) => optionLabel(t, opt);
  return (
    <div>
      <h2 className="font-display text-[26px] leading-tight mb-6" style={{ color: FOREST_DEEP }}>
        {t('checkInFlow.followUp.durationHeading')}
      </h2>
      <OptionList options={DURATION_OPTIONS} value={duration} onPick={setDuration} labelFor={labelFor} />
      <p className="text-[14px] mt-7 mb-2.5" style={{ color: INK }}>{t('checkInFlow.followUp.manageabilityLabel')}</p>
      <OptionList options={MANAGEABILITY_OPTIONS} value={manageability} onPick={setManageability} labelFor={labelFor} />
      <ContinueButton onClick={onContinue} disabled={!duration || !manageability} />
    </div>
  );
}

// --- Step: what would help today -----------------------------------------
export function StepWhatHelps({ selected, onToggle, custom, setCustom, onContinue }: {
  selected: string[];
  onToggle: (v: string) => void;
  custom: string;
  setCustom: (v: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  return (
    <div>
      <h2 className="font-display text-[26px] leading-tight mb-6" style={{ color: FOREST_DEEP }}>
        {t('checkInFlow.whatHelps.heading')}
      </h2>
      <p className="text-[13px] mb-3" style={{ color: INK_SOFT }}>{t('checkInFlow.whatHelps.helper')}</p>
      <MultiOptionList
        options={HELP_OPTIONS}
        selected={selected}
        onToggle={onToggle}
        custom={custom}
        setCustom={setCustom}
        placeholder={t('checkInFlow.whatHelps.customPlaceholder')}
        labelFor={(opt) => optionLabel(t, opt)}
      />
      <ContinueButton onClick={onContinue} disabled={selected.length === 0 && custom.trim().length === 0} />
    </div>
  );
}

// --- Step: what is taking up the space -----------------------------------
export function StepContext({ positive, selected, onToggle, custom, setCustom, onContinue }: {
  positive: boolean;
  selected: string[];
  onToggle: (v: string) => void;
  custom: string;
  setCustom: (v: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const options = positive ? CONTEXT_OPTIONS_GOOD : CONTEXT_OPTIONS_HARD;
  return (
    <div>
      <h2 className="font-display text-[26px] leading-tight mb-6" style={{ color: FOREST_DEEP }}>
        {positive ? t('checkInFlow.context.headingPositive') : t('checkInFlow.context.headingNegative')}
      </h2>
      <p className="text-[13px] mb-3" style={{ color: INK_SOFT }}>{t('checkInFlow.context.chooseAsManyAsFit')}</p>
      <MultiOptionList
        options={options}
        selected={selected}
        onToggle={onToggle}
        custom={custom}
        setCustom={setCustom}
        placeholder={t('checkInFlow.context.customPlaceholder')}
        labelFor={(opt) => optionLabel(t, opt)}
      />
      <ContinueButton onClick={onContinue} disabled={selected.length === 0 && custom.trim().length === 0} />
    </div>
  );
}
