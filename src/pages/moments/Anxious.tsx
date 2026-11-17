import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAuth } from '@/lib/auth';
import { saveToolEntry } from '@/lib/toolEntry';
import { resumeStepFor, saveActiveActivity, clearActiveActivity } from '@/lib/activeActivity';
import { BreathingVisual } from '@/components/BreathingVisual';

const CREAM = 'hsl(var(--forest))';
const SOFT = 'hsl(var(--forest) / 0.62)';

/** 03 · I'm feeling anxious — steel blue, three-step guided inquiry, one step at a time. */
export default function Anxious() {
  usePageMeta({
    title: 'Feeling anxious',
    description:
      'A step-by-step Moment for anxiety: name the worry, check whether it is happening now or might happen later, then slow your breathing.',
  });
  const { t } = useTranslation('moments');
  const navigate = useMomentNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useMomentState('step', () => resumeStepFor('anxious'));
  const [what, setWhat] = useMomentState('what', '');

  // Previously discarded the instant the person left this screen — never
  // saved, never visible again, same gap already fixed for Overthinking's
  // own "write it down" step.
  const persistWhat = async (text: string) => {
    const trimmed = text.trim();
    if (!user?.id || !trimmed) return;
    try {
      await saveToolEntry({
        userId: user.id,
        toolType: 'anxious_write',
        entryData: { thought: trimmed },
      });
    } catch { /* best-effort */ }
    import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: trimmed, source_type: 'tool_entry' }));
  };
  const [timing, setTiming] = useMomentState<'now' | 'later' | null>('timing', null);
  const [breathPhase, setBreathPhase] = useMomentState<'inhale' | 'exhale'>('breathPhase', 'inhale');
  const [completedBreaths, setCompletedBreaths] = useMomentState('completedBreaths', 0);
  const [done, setDone] = useMomentState('done', false);

  // Returning here from a feature this moment sent the user to (e.g. journaling)
  // — skip straight back to "how are you now" instead of restarting the flow.
  useEffect(() => {
    if (searchParams.get('reflect') === '1') setDone(true);
  }, [searchParams]);

  // Surfaces this moment on the dashboard's "Resume" card if the person
  // leaves part-way through, same as Right Now's other resumable exercises.
  useEffect(() => {
    if (done) clearActiveActivity('anxious');
    else if (step > 0) saveActiveActivity({ id: 'anxious', title: 'Feeling anxious', route: '/moments/anxious', step, total: 3 });
  }, [step, done]);

  useEffect(() => {
    if (step !== 2 || done) return;
    const id = window.setTimeout(() => {
      if (breathPhase === 'inhale') {
        setBreathPhase('exhale');
        return;
      }

      const nextCompleted = completedBreaths + 1;
      if (nextCompleted >= 4) {
        setCompletedBreaths(4);
        setDone(true);
        return;
      }
      setCompletedBreaths(nextCompleted);
      setBreathPhase('inhale');
    }, 4000);
    return () => window.clearTimeout(id);
  }, [step, done, breathPhase, completedBreaths]);

  const pill = {
    background: 'hsl(var(--forest) / 0.1)',
    border: '1px solid hsl(var(--forest) / 0.24)',
    color: CREAM,
  };

  return (
    <MomentChrome
      background="linear-gradient(180deg, #21384d 0%, #2c4a63 55%, #223b51 100%)"
    >
      <AnimatePresence mode="wait">
      {!done ? (
        <SoftTransition key="active" intent="crisis" className="pt-4">
          <h1 className="text-[26px] leading-tight" style={{ fontFamily: "var(--font-display)", color: CREAM }}>
            {t('anxious.headingPlain')} <em>{t('anxious.headingEmphasis')}</em>
          </h1>
          <p className="text-[13.5px] mt-2" style={{ color: SOFT }}>
            {t('anxious.subtitle')}
          </p>
          <p
            className="text-[14px] italic mt-5 mb-7"
            style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest) / 0.82)' }}
          >
            “{t('anxious.quote')}”
          </p>
          <MomentHowTo>{t('anxious.howItWorks')}</MomentHowTo>

          <p className="text-[11px] uppercase mb-3" style={{ color: SOFT, letterSpacing: '2px' }}>
            {t('anxious.stepLabel', { step: step + 1 })}
          </p>

          <AnimatePresence mode="wait">
          {step === 0 && (
            <SoftTransition key="step-0" intent="crisis">
              <p className="text-[15px]" style={{ color: CREAM }}>
                {t('anxious.step0Prompt')}
              </p>
              <textarea
                autoFocus
                value={what}
                onChange={(e) => setWhat(e.target.value)}
                rows={3}
                placeholder={t('anxious.step0Placeholder')}
                className="mt-3 w-full rounded-2xl p-3.5 text-[14px] bg-transparent outline-none resize-none"
                style={{ border: '1px solid hsl(var(--forest) / 0.2)', color: CREAM }}
              />
              <button
                type="button"
                onClick={() => { void persistWhat(what); setStep(1); }}
                disabled={!what.trim()}
                className="mt-4 w-full rounded-full py-3 text-[13.5px] disabled:opacity-40"
                style={pill}
              >
                {t('anxious.next')}
              </button>
            </SoftTransition>
          )}
          </AnimatePresence>

          {step >= 1 && what.trim() && (
            <div className="mb-4 rounded-2xl px-4 py-3" style={{ border: '1px solid hsl(var(--forest) / 0.18)' }}>
              <p className="text-[11px] uppercase mb-1" style={{ color: SOFT, letterSpacing: '1.5px' }}>
                {t('anxious.youWrote', 'What you wrote')}
              </p>
              <p className="text-[14px] italic" style={{ color: CREAM, fontFamily: "var(--font-display)" }}>
                “{what.trim()}”
              </p>
            </div>
          )}

          <AnimatePresence mode="wait">
          {step === 1 && (
            <SoftTransition key="step-1" intent="crisis">
              <p className="text-[15px]" style={{ color: CREAM }}>
                {t('anxious.step1Prompt')}
              </p>
              <div className="mt-4 flex flex-col gap-2.5">
                {([['now', t('anxious.optionNow')], ['later', t('anxious.optionLater')]] as const).map(
                  ([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => { setTiming(id); setStep(2); }}
                      className="rounded-2xl px-4 py-3.5 text-left text-[14px]"
                      style={pill}
                    >
                      {label}
                    </button>
                  ),
                )}
              </div>
            </SoftTransition>
          )}

          {step === 2 && (
            <SoftTransition key="step-2" intent="crisis" className="text-center">
              <p className="text-[15px] mb-6" style={{ color: CREAM }}>
                {timing === 'later' ? t('anxious.step2PromptLater') : t('anxious.step2PromptNow')}
              </p>
              <BreathingVisual
                className="mx-auto"
                phase={breathPhase === 'inhale' ? 'inhale' : 'exhale'}
                inhaleSeconds={4}
                exhaleSeconds={4}
                restSize={123}
                activeSize={168}
                fill="radial-gradient(circle, hsl(var(--forest) / 0.24) 0%, hsl(var(--forest) / 0) 70%)"
                borderColor="hsl(var(--forest) / 0.32)"
                style={{ color: CREAM }}
              >
                <span className="text-[13px] italic" style={{ fontFamily: "var(--font-display)" }}>
                  {breathPhase === 'inhale' ? t('anxious.breatheIn') : t('anxious.breatheOut')}
                </span>
              </BreathingVisual>
              <p className="text-[12px] mt-6" style={{ color: SOFT, letterSpacing: '1px' }}>
                {t('anxious.breathCount', { current: Math.min(completedBreaths + 1, 4), total: 4 })}
              </p>
              <button type="button" onClick={() => setDone(true)} className="mt-4 text-[12.5px] underline" style={{ color: SOFT }}>
                {t('anxious.thatsEnough')}
              </button>
            </SoftTransition>
          )}
          </AnimatePresence>

        </SoftTransition>
      ) : (
        <SoftTransition key="done" intent="crisis" className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
          <p className="text-[22px] italic" style={{ fontFamily: "var(--font-display)", color: CREAM }}>
            {t('anxious.done')}
          </p>
          <MomentReflection
            settleFirst
            momentId="anxious"
            engaged={completedBreaths > 0}
            theraRef={what}
            pillBg="hsl(var(--forest) / 0.08)"
            pillBorder="hsl(var(--forest) / 0.22)"
            pillText={CREAM}
            accentColor="hsl(var(--forest))"
          />
        </SoftTransition>
      )}
      </AnimatePresence>
    </MomentChrome>
  );
}
