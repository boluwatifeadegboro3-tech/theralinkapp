import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import type { NextStep, NextStepsPlan } from '@/lib/checkin/nextSteps';
import { whenLabel } from '@/lib/checkin/nextSteps';
import { CARD_BORDER, FEEL_NOW_OPTIONS, FOREST, FOREST_DEEP, INK, INK_SOFT, SAGE, WHITE } from '../constants';
import { optionLabel } from '../logic';
import { AddPlanToFocus } from '@/components/checkin/AddPlanToFocus';

// --- Step 5 --------------------------------------------------------------
export function Step5({ reflection, loading, plan, personalizing, completedStepIds, showFeedback, feedback, onFeedback, onPickStep, onTalkToThera, onTalkToTherapist, onDone, loadingAlternatives, showCrisis, onGetHelp, onContinueWithFocus, onGetOtherRecommendation, sameWorse, addingToFocus, addedToFocus, onAddToFocus }: {
  addingToFocus?: boolean;
  addedToFocus?: boolean;
  onAddToFocus?: () => void;
  reflection: string;
  loading: boolean;
  plan: NextStepsPlan | null;
  personalizing: boolean;
  completedStepIds: string[];
  showFeedback: boolean;
  feedback: string | null;
  onFeedback: (v: string) => void;
  onPickStep: (step: NextStep) => void;
  onTalkToThera: () => void;
  onTalkToTherapist: () => void;
  onDone: () => void;
  loadingAlternatives?: boolean;
  showCrisis?: boolean;
  onGetHelp?: () => void;
  /** Generate fresh actions for the same focus area. */
  onContinueWithFocus?: () => void;
  /** Fetch different alternatives (only offered when feeling same/worse). */
  onGetOtherRecommendation?: () => void;
  /** True when the last feedback was "No different" or "Difficult". */
  sameWorse?: boolean;
}) {
  const { t } = useTranslation('dashboard');

  return (
    <div className="space-y-8 text-center">
      <p className="eyebrow" style={{ color: FOREST }}>{t('checkInFlow.result.whatIHeard')}</p>

      <AnimatePresence mode="wait" initial={false}>
        {loading ? (
          <motion.p
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="italic"
            style={{ fontFamily: "var(--font-display)", color: INK_SOFT, fontSize: 18 }}
          >
            {t('checkInFlow.result.oneMoment')}
          </motion.p>
        ) : (
          <motion.p
            key="reflection"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="italic px-2"
            style={{
              fontFamily: "var(--font-display)",
              color: FOREST_DEEP,
              fontSize: 22,
              lineHeight: 1.5,
              maxWidth: 520,
              margin: '0 auto',
            }}
          >
            {reflection}
          </motion.p>
        )}
      </AnimatePresence>

      {!loading && (!plan || plan.steps.length === 0) && (
        <p className="text-[14px]" style={{ color: INK_SOFT, fontFamily: "var(--font-sans)" }}>
          {t('checkInFlow.result.doingOkay')}
        </p>
      )}


      {plan && plan.steps.length > 0 && (
        <motion.div
          key={plan.steps.map((s) => s.id).join(',')}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="pt-2 space-y-3 text-left"
        >
          <p
            className="text-center eyebrow"
            style={{ color: FOREST, opacity: personalizing || loadingAlternatives ? 0.6 : 1 }}
          >
            {personalizing
              ? t('checkInFlow.result.shapingNextSteps')
              : loadingAlternatives
                ? t('checkInFlow.result.findingDifferent')
                : t('checkInFlow.result.chosenForWhatYouShared')}
          </p>
          {[...plan.steps]
            .sort((a, b) => Number(completedStepIds.includes(a.id)) - Number(completedStepIds.includes(b.id)))
            .map((s) => {
            const done = completedStepIds.includes(s.id);
            return (
            <button
              key={s.id}
              type="button"
              onClick={() => onPickStep(s)}
              className="w-full text-left rounded-2xl p-4 transition-colors bg-card hover:bg-card/80"
              style={{
                border: `1px solid ${SAGE}33`,
                opacity: done ? 0.6 : 1,
              }}
            >
              {s.concern && (
                <p className="text-[10px] uppercase mb-1" style={{ color: SAGE, letterSpacing: 1 }}>
                  {t('checkInFlow.result.forConcern', { concern: s.concern.replace(/_/g, ' ') })}
                </p>
              )}
              <p
                className="flex items-center gap-2 text-[11px] uppercase tracking-wider mb-1"
                style={{ color: SAGE, fontFamily: "var(--font-sans)", letterSpacing: 1 }}
              >
                <span>{done ? t('checkInFlow.result.done') : whenLabel(t, s.when)}</span>
                {!done && s.durationMin != null && (
                  <span
                    className="lowercase tracking-normal rounded-full px-2 py-0.5"
                    style={{ border: `1px solid ${SAGE}55`, letterSpacing: 0 }}
                  >
                    {t('checkInFlow.result.durationMin', { minutes: s.durationMin })}
                  </span>
                )}
              </p>
              <p
                className="text-[15px] mb-1"
                style={{ color: FOREST_DEEP, fontFamily: "var(--font-sans)", fontWeight: 500 }}
              >
                {s.title}
              </p>
              <p
                className="text-[13px] mb-3"
                style={{ color: INK_SOFT, fontFamily: "var(--font-sans)", lineHeight: 1.5 }}
              >
                {s.detail}
              </p>
              {s.concern && (
                <p className="mb-3 text-[12px] text-muted-foreground">
                  {t('checkInFlow.result.whyThisFits', { concern: s.concern.replace(/_/g, ' ') })}
                </p>
              )}
              <span
                className="inline-flex items-center gap-1.5 text-[13px]"
                style={{ color: FOREST_DEEP, fontFamily: "var(--font-sans)" }}
              >
                {done ? t('checkInFlow.result.doItAgain') : s.cta}
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
            );
          })}
          {!personalizing && !loadingAlternatives && onAddToFocus && <AddPlanToFocus busy={Boolean(addingToFocus)} added={Boolean(addedToFocus)} onAdd={onAddToFocus} onSkip={onDone} />}
        </motion.div>
      )}

      {showFeedback && (
        <div className="rounded-2xl p-4 text-left" style={{ border: `1px solid ${SAGE}33`, background: WHITE }}>
          <p className="eyebrow mb-1" style={{ color: FOREST }}>{t('checkInFlow.result.doneForTodayEyebrow')}</p>
          <p className="text-[14px] mb-3" style={{ color: INK, fontFamily: "var(--font-sans)" }}>{t('checkInFlow.result.howDidThatFeel')}</p>
          <div className="grid grid-cols-2 gap-2">
            {FEEL_NOW_OPTIONS.map((opt, i) => {
              const active = feedback === opt;
              const isTrailingOdd = FEEL_NOW_OPTIONS.length % 2 === 1 && i === FEEL_NOW_OPTIONS.length - 1;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onFeedback(opt)}
                  aria-pressed={active}
                  className={`rounded-xl px-3 py-3 text-[13px] font-medium transition-colors hover:bg-black/5 active:scale-[0.98] ${isTrailingOdd ? 'col-span-2' : ''}`}
                  style={{
                    background: active ? FOREST : 'transparent',
                    color: active ? WHITE : INK,
                    border: `1px solid ${active ? FOREST : `${INK_SOFT}66`}`,
                  }}
                >
                  {optionLabel(t, opt)}
                </button>
              );
            })}
          </div>

          {feedback && (
            <div className="mt-5 pt-4" style={{ borderTop: `1px solid ${CARD_BORDER}` }}>
              {sameWorse && (
                <p className="text-[13px] mb-3 leading-relaxed" style={{ color: INK_SOFT, fontFamily: "var(--font-sans)" }}>
                  {t(
                    'checkInFlow.result.sameWorseAck',
                    "Thank you for saying so. It is okay that this one did not shift things. Different days need different things, so let's try something else.",
                  )}
                </p>
              )}
              <p className="text-[14px] mb-3" style={{ color: INK, fontFamily: "var(--font-sans)", fontWeight: 500 }}>
                {t('checkInFlow.result.whatNext', 'What would you like to do next?')}
              </p>
              <div className="space-y-2">
                {onContinueWithFocus && (
                  <button
                    type="button"
                    onClick={onContinueWithFocus}
                    disabled={personalizing || loadingAlternatives}
                    className="w-full inline-flex items-center justify-between rounded-xl px-4 py-3 text-[13.5px] disabled:opacity-50"
                    style={{ background: FOREST, color: WHITE, fontFamily: "var(--font-sans)" }}
                  >
                    {personalizing
                      ? t('checkInFlow.result.shapingNextSteps')
                      : t('checkInFlow.result.continueWithFocus', 'Continue with my focus')}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                {sameWorse && onGetOtherRecommendation && (
                  <button
                    type="button"
                    onClick={onGetOtherRecommendation}
                    disabled={loadingAlternatives || personalizing}
                    className="w-full rounded-xl px-4 py-3 text-[13.5px] disabled:opacity-50"
                    style={{ border: `1px solid ${CARD_BORDER}`, color: INK, fontFamily: "var(--font-sans)" }}
                  >
                    {loadingAlternatives
                      ? t('checkInFlow.result.findingDifferent')
                      : t('checkInFlow.result.getOtherRecommendation', 'Get other recommendation')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onDone}
                  className="w-full rounded-xl px-4 py-3 text-[13.5px]"
                  style={{ border: `1px solid ${CARD_BORDER}`, color: INK_SOFT, fontFamily: "var(--font-sans)" }}
                >
                  {t('checkInFlow.result.comeBackTomorrow', 'Come back tomorrow')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {showCrisis && (
        <div className="rounded-2xl p-4 text-left space-y-2" style={{ border: '1px solid hsl(var(--destructive) / 0.3)', background: 'hsl(var(--destructive) / 0.05)' }}>
          <p className="text-[14px] font-medium" style={{ color: 'hsl(var(--destructive))', fontFamily: "var(--font-sans)" }}>
            {t('checkInFlow.result.notShiftingHeading')}
          </p>
          <p className="text-[13px] leading-relaxed" style={{ color: INK_SOFT, fontFamily: "var(--font-sans)" }}>
            {t('checkInFlow.result.notShiftingBody')}
          </p>
          <button
            type="button"
            onClick={onGetHelp}
            className="text-[13px] underline underline-offset-4"
            style={{ color: 'hsl(var(--destructive))', fontFamily: "var(--font-sans)" }}
          >
            {t('checkInFlow.result.seeSupportOptions')}
          </button>
        </div>
      )}

      <div className="flex flex-col items-center gap-3 pt-4">
        <button
          onClick={onTalkToThera}
          disabled={loading}
          className="px-6 py-3 rounded-full transition-all disabled:opacity-40"
          style={{
            background: FOREST_DEEP,
            color: 'hsl(var(--cream))',
            fontFamily: "var(--font-sans)",
            fontSize: 14,
          }}
        >
          {t('checkInFlow.result.talkToTheraAboutThis')}
        </button>
        <button
          type="button"
          onClick={onTalkToTherapist}
          className="px-6 py-2 text-[14px] font-medium text-primary underline underline-offset-4"
        >
          {t('checkInFlow.result.talkWithTherapist')}
        </button>
        <button
          onClick={onDone}
          className="text-[14px] underline-offset-4 hover:underline"
          style={{ color: INK_SOFT, fontFamily: "var(--font-sans)" }}
        >
          {showFeedback ? t('checkInFlow.result.doneForTodayButton') : t('checkInFlow.result.exitWithoutActionButton')}
        </button>
      </div>

    </div>
  );
}
