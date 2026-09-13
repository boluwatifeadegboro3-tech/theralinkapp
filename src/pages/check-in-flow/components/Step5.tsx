import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { NextStep, NextStepsPlan } from '@/lib/checkin/nextSteps';
import { CREAM_DEEP, FEEL_NOW_OPTIONS, FOREST, FOREST_DEEP, INK, INK_SOFT, SAGE, WHITE } from '../constants';
import { optionLabel } from '../logic';

// --- Step 5 --------------------------------------------------------------
export function Step5({ reflection, loading, plan, personalizing, completedStepIds, noticed, showFeedback, feedback, onFeedback, onViewWellbeing, onPickStep, onTalkToThera, onDone, loadingAlternatives, showCrisis, onGetHelp, patternNote, progressLine, who5Due, onOfferWho5, onContinueWithFocus, onGetOtherRecommendation, sameWorse }: {
  reflection: string;
  loading: boolean;
  plan: NextStepsPlan | null;
  personalizing: boolean;
  completedStepIds: string[];
  noticed?: { label: string; value: string }[];
  showFeedback: boolean;
  feedback: string | null;
  onFeedback: (v: string) => void;
  onViewWellbeing: () => void;
  onPickStep: (step: NextStep) => void;
  onTalkToThera: () => void;
  onDone: () => void;
  loadingAlternatives?: boolean;
  showCrisis?: boolean;
  onGetHelp?: () => void;
  /** Repeated-pattern detection (category 3.2 of the adaptive engine) — a
   * plain-language note when the same signal has shown up several times
   * recently. Never forces anything; onOfferWho5 is a separate, optional
   * offer for the same moment. */
  patternNote?: string | null;
  /** One cautious line comparing today with recent days. */
  progressLine?: string | null;
  who5Due?: boolean;
  onOfferWho5?: () => void;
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
      <p className="eyebrow" style={{ color: FOREST }}>{t('checkInFlow.result.whatWeHeard')}</p>

      {loading ? (
        <p className="italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: INK_SOFT, fontSize: 18 }}>
          {t('checkInFlow.result.oneMoment')}
        </p>
      ) : (
        <p
          className="italic px-2"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: FOREST_DEEP,
            fontSize: 22,
            lineHeight: 1.5,
            maxWidth: 520,
            margin: '0 auto',
          }}
        >
          {reflection}
        </p>
      )}

      {progressLine && (
        <p className="text-[13.5px]" style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}>
          {progressLine}
        </p>
      )}



      {noticed && noticed.length > 0 && (
        <div className="text-left rounded-2xl p-4" style={{ border: `1px solid ${SAGE}33`, background: WHITE }}>
          <p className="eyebrow mb-3" style={{ color: FOREST }}>{t('checkInFlow.result.whatWeNoticed')}</p>
          <div className="space-y-1.5">
            {noticed.map((n) => (
              <div key={n.label} className="flex items-baseline justify-between gap-4">
                <span className="text-[13px]" style={{ color: INK_SOFT }}>{n.label}</span>
                <span className="text-[13px] text-right" style={{ color: FOREST_DEEP, fontWeight: 500 }}>{n.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {patternNote && (
        <div className="text-left rounded-2xl p-4" style={{ border: `1px solid ${SAGE}33`, background: WHITE }}>
          <p className="eyebrow mb-2" style={{ color: FOREST }}>{t('checkInFlow.result.patternWorthNaming')}</p>
          <p className="text-[13.5px]" style={{ color: INK }}>{patternNote}</p>
        </div>
      )}

      {who5Due && onOfferWho5 && (
        <div className="text-left rounded-2xl p-4" style={{ border: `1px solid ${SAGE}33`, background: WHITE }}>
          <p className="eyebrow mb-2" style={{ color: FOREST }}>{t('checkInFlow.result.validatedTitle')}</p>
          <p className="text-[13.5px] mb-3" style={{ color: INK }}>
            {t('checkInFlow.result.validatedBody')}
          </p>
          <button
            type="button"
            onClick={onOfferWho5}
            className="text-[13px] font-medium underline"
            style={{ color: FOREST }}
          >
            {t('checkInFlow.result.takeWho5')}
          </button>
        </div>
      )}

      {!loading && (!plan || plan.steps.length === 0) && (
        <p className="text-[14px]" style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}>
          {t('checkInFlow.result.doingOkay')}
        </p>
      )}


      {plan && plan.steps.length > 0 && (
        <div className="pt-2 space-y-3 text-left">
          <p
            className="text-center eyebrow"
            style={{ color: FOREST, opacity: personalizing || loadingAlternatives ? 0.6 : 1 }}
          >
            {personalizing
              ? t('checkInFlow.result.shapingNextSteps')
              : loadingAlternatives
                ? t('checkInFlow.result.findingDifferent')
                : (plan.theme || t('checkInFlow.result.whatMightHelpNext'))}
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
              <p
                className="flex items-center gap-2 text-[11px] uppercase tracking-wider mb-1"
                style={{ color: SAGE, fontFamily: "'Outfit', sans-serif", letterSpacing: 1 }}
              >
                <span>{done ? t('checkInFlow.result.done') : s.when}</span>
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
                style={{ color: FOREST_DEEP, fontFamily: "'Outfit', sans-serif", fontWeight: 500 }}
              >
                {s.title}
              </p>
              <p
                className="text-[13px] mb-3"
                style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif", lineHeight: 1.5 }}
              >
                {s.detail}
              </p>
              <span
                className="inline-flex items-center gap-1.5 text-[13px]"
                style={{ color: FOREST_DEEP, fontFamily: "'Outfit', sans-serif" }}
              >
                {done ? t('checkInFlow.result.doItAgain') : s.cta}
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
            );
          })}
        </div>
      )}

      {showFeedback && (
        <div className="rounded-2xl p-4 text-left" style={{ border: `1px solid ${SAGE}33`, background: WHITE }}>
          <p className="eyebrow mb-1" style={{ color: FOREST }}>{t('checkInFlow.result.doneForTodayEyebrow')}</p>
          <p className="text-[14px] mb-3" style={{ color: INK, fontFamily: "'Outfit', sans-serif" }}>{t('checkInFlow.result.howDidThatFeel')}</p>
          <div className="grid grid-cols-2 gap-2">
            {FEEL_NOW_OPTIONS.map((opt) => {
              const active = feedback === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onFeedback(opt)}
                  aria-pressed={active}
                  className="rounded-xl px-3 py-3 text-[13px] transition-colors"
                  style={{
                    background: active ? FOREST : 'transparent',
                    color: active ? WHITE : INK,
                    border: `1px solid ${active ? FOREST : CREAM_DEEP}`,
                  }}
                >
                  {optionLabel(t, opt)}
                </button>
              );
            })}
          </div>

          {feedback && (
            <div className="mt-5 pt-4" style={{ borderTop: `1px solid ${CREAM_DEEP}` }}>
              <p className="text-[14px] mb-3" style={{ color: INK, fontFamily: "'Outfit', sans-serif", fontWeight: 500 }}>
                {t('checkInFlow.result.whatNext', 'What would you like to do next?')}
              </p>
              <div className="space-y-2">
                {onContinueWithFocus && (
                  <button
                    type="button"
                    onClick={onContinueWithFocus}
                    disabled={personalizing || loadingAlternatives}
                    className="w-full inline-flex items-center justify-between rounded-xl px-4 py-3 text-[13.5px] disabled:opacity-50"
                    style={{ background: FOREST, color: WHITE, fontFamily: "'Outfit', sans-serif" }}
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
                    style={{ border: `1px solid ${CREAM_DEEP}`, color: INK, fontFamily: "'Outfit', sans-serif" }}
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
                  style={{ border: `1px solid ${CREAM_DEEP}`, color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}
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
          <p className="text-[14px] font-medium" style={{ color: 'hsl(var(--destructive))', fontFamily: "'Outfit', sans-serif" }}>
            {t('checkInFlow.result.notShiftingHeading')}
          </p>
          <p className="text-[13px] leading-relaxed" style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}>
            {t('checkInFlow.result.notShiftingBody')}
          </p>
          <button
            type="button"
            onClick={onGetHelp}
            className="text-[13px] underline underline-offset-4"
            style={{ color: 'hsl(var(--destructive))', fontFamily: "'Outfit', sans-serif" }}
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
            fontFamily: "'Outfit', sans-serif",
            fontSize: 14,
          }}
        >
          {t('checkInFlow.result.talkToTheraAboutThis')}
        </button>
        <button
          onClick={onViewWellbeing}
          className="text-[13px] underline-offset-4 hover:underline"
          style={{ color: FOREST, fontFamily: "'Outfit', sans-serif" }}
        >
          {t('checkInFlow.result.viewMyWellbeing')}
        </button>
        <button
          onClick={onDone}
          className="text-[14px] underline-offset-4 hover:underline"
          style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}
        >
          {t('checkInFlow.result.doneForTodayButton')}
        </button>
      </div>

    </div>
  );
}
