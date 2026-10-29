import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useEffect } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { resumeStepFor, saveActiveActivity, clearActiveActivity } from '@/lib/activeActivity';

const CREAM = '#eef3f8';
const SOFT = 'rgba(238,243,248,0.62)';

/** 03 · I'm feeling anxious — steel blue, three-step guided inquiry, one step at a time. */
export default function Anxious() {
  usePageMeta({ title: 'Feeling anxious. Theralink', description: '' });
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
      await supabase.from('user_tool_entries').insert({
        user_id: user.id,
        tool_type: 'anxious_write',
        entry_data: { thought: trimmed },
      });
    } catch { /* best-effort */ }
    import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: trimmed, source_type: 'tool_entry' }));
  };
  const [timing, setTiming] = useMomentState<'now' | 'later' | null>('timing', null);
  const [breathPhase, setBreathPhase] = useMomentState<'inhale' | 'exhale'>('breathPhase', 'inhale');
  const [completedBreaths, setCompletedBreaths] = useMomentState('completedBreaths', 0);
  const [done, setDone] = useMomentState('done', false);
  const reduceMotion = useReducedMotion();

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
    background: 'rgba(223,235,245,0.1)',
    border: '1px solid rgba(223,235,245,0.24)',
    color: CREAM,
  };

  return (
    <MomentChrome
      darkText
      background="linear-gradient(180deg, #21384d 0%, #2c4a63 55%, #223b51 100%)"
    >
      {!done ? (
        <div className="pt-4">
          <h1 className="text-[26px] leading-tight" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
            {t('anxious.headingPlain')} <em>{t('anxious.headingEmphasis')}</em>
          </h1>
          <p className="text-[13.5px] mt-2" style={{ color: SOFT }}>
            {t('anxious.subtitle')}
          </p>
          <p
            className="text-[14px] italic mt-5 mb-7"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'rgba(238,243,248,0.82)' }}
          >
            “{t('anxious.quote')}”
          </p>
          <MomentHowTo>{t('anxious.howItWorks')}</MomentHowTo>

          <p className="text-[11px] uppercase mb-3" style={{ color: SOFT, letterSpacing: '2px' }}>
            {t('anxious.stepLabel', { step: step + 1 })}
          </p>

          {step === 0 && (
            <div>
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
                style={{ border: '1px solid rgba(223,235,245,0.2)', color: CREAM }}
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
            </div>
          )}

          {step >= 1 && what.trim() && (
            <div className="mb-4 rounded-2xl px-4 py-3" style={{ border: '1px solid rgba(223,235,245,0.18)' }}>
              <p className="text-[11px] uppercase mb-1" style={{ color: SOFT, letterSpacing: '1.5px' }}>
                {t('anxious.youWrote', 'What you wrote')}
              </p>
              <p className="text-[14px] italic" style={{ color: CREAM, fontFamily: "'Cormorant Garamond', serif" }}>
                “{what.trim()}”
              </p>
            </div>
          )}

          {step === 1 && (
            <div>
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
            </div>
          )}

          {step === 2 && (
            <div className="text-center">
              <p className="text-[15px] mb-6" style={{ color: CREAM }}>
                {timing === 'later' ? t('anxious.step2PromptLater') : t('anxious.step2PromptNow')}
              </p>
              <div
                key={breathPhase}
                className="mx-auto rounded-full flex items-center justify-center"
                style={{
                  width: 150,
                  height: 150,
                  background: 'radial-gradient(circle, rgba(200,222,240,0.24) 0%, rgba(200,222,240,0) 70%)',
                  border: '1px solid rgba(200,222,240,0.32)',
                  color: CREAM,
                  animation: reduceMotion
                    ? 'none'
                    : `${breathPhase === 'inhale' ? 'theralink-breathe-in' : 'theralink-breathe-out'} 4s ease-in-out forwards`,
                  transform: reduceMotion ? (breathPhase === 'inhale' ? 'scale(1.12)' : 'scale(0.82)') : undefined,
                }}
              >
                <span className="text-[13px] italic" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  {breathPhase === 'inhale' ? t('anxious.breatheIn') : t('anxious.breatheOut')}
                </span>
              </div>
              <style>{`
                @keyframes theralink-breathe-in { from { transform: scale(.82); } to { transform: scale(1.12); } }
                @keyframes theralink-breathe-out { from { transform: scale(1.12); } to { transform: scale(.82); } }
              `}</style>
              <p className="text-[12px] mt-6" style={{ color: SOFT, letterSpacing: '1px' }}>
                {t('anxious.breathCount', { current: Math.min(completedBreaths + 1, 4), total: 4 })}
              </p>
              <button type="button" onClick={() => setDone(true)} className="mt-4 text-[12.5px] underline" style={{ color: SOFT }}>
                {t('anxious.thatsEnough')}
              </button>
            </div>
          )}

        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
          <p className="text-[22px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
            {t('anxious.done')}
          </p>
          <MomentReflection
            momentId="anxious"
            engaged={completedBreaths > 0}
            theraRef={what}
            pillBg="rgba(223,235,245,0.08)"
            pillBorder="rgba(223,235,245,0.22)"
            pillText={CREAM}
            accentColor="#42688a"
          />
        </div>
      )}
    </MomentChrome>
  );
}
