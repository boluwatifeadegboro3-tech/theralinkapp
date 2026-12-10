import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useMomentWritingSave } from '@/hooks/useMomentWritingSave';
import { useAuth } from '@/lib/auth';

const CREAM = 'hsl(var(--forest))';
const SOFT = 'hsl(var(--forest) / 0.62)';

/** 04 · I'm overthinking — deep amber, expanding rings, externalise then interrupt. */
export default function Overthinking() {
  usePageMeta({
    title: 'Overthinking',
    description:
      'Get looping thoughts out of your head and onto the page, then break the cycle with a quick physical pattern interrupt.',
  });
  const { t } = useTranslation('moments');
  const { user } = useAuth();
  const navigate = useMomentNavigate();
  const { save, saving } = useMomentWritingSave('overthinking_reset');
  const [searchParams] = useSearchParams();
  const [thought, setThought] = useMomentState('thought', '');
  const [phase, setPhase] = useMomentState<'capture' | 'break' | 'underneath' | 'done'>('phase', 'capture');
  const [secs, setSecs] = useMomentState('secs', 60);
  // What they'd written stays visible through the break phase even though
  // the textarea itself (and `thought`) is only shown in `capture`.
  const [written, setWritten] = useMomentState('written', '');
  // Which path led to `done`, so its heading/body can say something true —
  // "the loop is broken" only makes sense after the breathing exercise, not
  // after someone just wanted to write it down and stop there, or after
  // they went off to journal about what's underneath it.
  const [doneReason, setDoneReason] = useMomentState<'break' | 'save' | 'underneath'>('doneReason', 'break');

  useEffect(() => {
    if (searchParams.get('reflect') === '1') {
      setDoneReason('underneath');
      setPhase('done');
    }
  }, [searchParams]);

  // Previously the written thought was only ever held in local state and
  // discarded the moment this component unmounted — nothing downstream
  // (the breathing steps, the "how are you now" suggestions, or a Thera
  // handoff) ever saw it. Persisting it is what makes the existing
  // "pick up what you wrote" context (useSupportChat.primeFromContext)
  // actually work for this moment, same as it already does for check-ins.
  const persistThought = async () => {
    const text = thought.trim();
    if (!(await save({ thought: text }))) return false;
    setWritten(text);
    return true;
  };

  useEffect(() => {
    if (phase !== 'break') return;
    const id = setInterval(() => {
      setSecs((s) => {
        if (s <= 1) { clearInterval(id); setPhase('underneath'); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  const BREAK_STEPS = [
    t('overthinking.breakStep1'),
    t('overthinking.breakStep2'),
    t('overthinking.breakStep3'),
    t('overthinking.breakStep4'),
    t('overthinking.breakStep5'),
  ];

  const stepIdx = Math.min(BREAK_STEPS.length - 1, Math.floor((60 - secs) / 12));
  const pill = {
    background: 'hsl(var(--forest) / 0.1)',
    border: '1px solid hsl(var(--forest) / 0.24)',
    color: CREAM,
  };

  return (
    <MomentChrome
      hero={phase === 'done' ? undefined : {
        title: <>{t('overthinking.headingPlain')} <em>{t('overthinking.headingEmphasis')}</em></>,
        kicker: t('overthinking.kicker', 'Overthinking · 3 short steps'),
        step: phase === 'capture' ? 1 : phase === 'break' ? 2 : 3,
        total: 3,
      }}
    >
      <AnimatePresence mode="wait">
      {phase === 'capture' && (
        <SoftTransition key="capture" intent="crisis" className="pt-4 pb-10">
          <p className="text-[13.5px] mt-2" style={{ color: SOFT }}>
            {t('overthinking.subtitle')}
          </p>
          <textarea
            autoFocus
            value={thought}
            onChange={(e) => setThought(e.target.value)}
            rows={6}
            placeholder={t('overthinking.placeholder')}
            className="w-full rounded-2xl p-4 text-[14px] bg-transparent outline-none resize-none"
            style={{ border: '1px solid hsl(var(--forest) / 0.2)', color: CREAM }}
          />
          <button
            type="button"
            disabled={saving || !thought.trim()}
            onClick={async () => { if (!(await persistThought())) return; setSecs(60); setDoneReason('break'); setPhase('break'); }}
            className="relative z-10 mt-4 w-full rounded-full py-3 text-[13.5px] disabled:opacity-40"
            style={pill}
          >
            {t('overthinking.nextStep', 'Next: circuit break (60 seconds)')}
          </button>
          <div className="flex justify-center mt-3">
            <button
              type="button"
              onClick={() => { setSecs(60); setDoneReason('break'); setPhase('break'); }}
              className="text-[12.5px] underline-offset-4 hover:underline"
              style={{ color: SOFT }}
            >
              {t('overthinking.skipStep', 'Skip this step')}
            </button>
          </div>
        </SoftTransition>
      )}

      {phase === 'underneath' && (
        <SoftTransition key="underneath" intent="crisis" className="pt-6 pb-10">
          {written && (
            <div className="mb-4 px-4 py-3 rounded-xl" style={{ background: 'hsl(var(--forest) / 0.06)', border: '1px solid hsl(var(--forest) / 0.16)' }}>
              <p className="text-[10px] uppercase mb-1" style={{ color: SOFT, letterSpacing: '1.5px' }}>{t('overthinking.writtenLabel')}</p>
              <p className="text-[13px] italic" style={{ fontFamily: "var(--font-display)", color: CREAM }}>“{written}”</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              const returnTo = encodeURIComponent('/moments/overthinking?reflect=1');
              navigate(written ? `/journal/new?returnTo=${returnTo}&prompt=${encodeURIComponent(written)}` : `/journal/new?returnTo=${returnTo}`);
            }}
            className="w-full rounded-2xl px-4 py-4 text-left"
            style={pill}
          >
            <span className="block text-[14px]">{t('overthinking.whatsUnderneath')}</span>
            <span className="block text-[12.5px]" style={{ color: SOFT }}>
              {t('overthinking.underneathStepBody', 'Write a little about what this thought might be protecting you from. Opens a journal page with your thought already in it.')}
            </span>
            {!user && (
              <span className="mt-1 block text-[12px]" style={{ color: SOFT }}>
                {t('newMoments.journalNeedsAccount', 'Your journal is kept in your account, so you will be asked to sign in first.')}
              </span>
            )}
          </button>
          <div className="flex justify-center mt-3">
            <button
              type="button"
              onClick={() => setPhase('done')}
              className="text-[12.5px] underline-offset-4 hover:underline"
              style={{ color: SOFT }}
            >
              {t('overthinking.skipStep', 'Skip this step')}
            </button>
          </div>
        </SoftTransition>
      )}

      {phase === 'break' && (
        <SoftTransition key="break" intent="crisis" className="flex-1 flex flex-col items-center justify-center min-h-[420px] text-center">
          {written && (
            <div className="max-w-xs mb-6 px-4 py-3 rounded-xl" style={{ background: 'hsl(var(--forest) / 0.06)', border: '1px solid hsl(var(--forest) / 0.16)' }}>
              <p className="text-[10px] uppercase mb-1" style={{ color: SOFT, letterSpacing: '1.5px' }}>{t('overthinking.writtenLabel')}</p>
              <p className="text-[13px] italic" style={{ fontFamily: "var(--font-display)", color: CREAM }}>“{written}”</p>
            </div>
          )}
          <p className="text-[13px] mb-3" style={{ color: SOFT }}>{t('overthinking.circuitBreakLabel')}</p>
          <p className="text-[26px] italic" style={{ fontFamily: "var(--font-display)", color: CREAM }}>
            {BREAK_STEPS[stepIdx]}
          </p>
          <p className="text-[30px] mt-6" style={{ fontFamily: "'DM Mono', monospace", color: CREAM }}>{secs}</p>
          <button type="button" onClick={() => setPhase('underneath')} className="mt-6 text-[12.5px] underline" style={{ color: SOFT }}>
            {t('overthinking.thatsEnough')}
          </button>
        </SoftTransition>
      )}

      {phase === 'done' && (
        <SoftTransition key="done" intent="crisis" className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
          {/* Previously only shown during the break countdown, then gone by
              the time the person reached this screen — so circuit break's
              "loop is broken" message read as generic, disconnected from
              what they'd actually just written, which is what made it feel
              like nothing happened with it. Now it stays visible through to
              the end, whichever path got them here. */}
          {written && (
            <div className="max-w-xs mb-6 px-4 py-3 rounded-xl" style={{ background: 'hsl(var(--forest) / 0.06)', border: '1px solid hsl(var(--forest) / 0.16)' }}>
              <p className="text-[10px] uppercase mb-1" style={{ color: SOFT, letterSpacing: '1.5px' }}>{t('overthinking.writtenLabel')}</p>
              <p className="text-[13px] italic" style={{ fontFamily: "var(--font-display)", color: CREAM }}>“{written}”</p>
            </div>
          )}
          <p className="text-[22px] italic" style={{ fontFamily: "var(--font-display)", color: CREAM }}>
            {t(`overthinking.${doneReason === 'save' ? 'savedHeading' : doneReason === 'underneath' ? 'underneathHeading' : 'done'}`)}
          </p>
          <p className="text-[13px] mt-1.5" style={{ color: SOFT }}>
            {t(`overthinking.${doneReason === 'save' ? 'savedBody' : doneReason === 'underneath' ? 'underneathBody' : 'doneBody'}`)}
          </p>
          <MomentReflection
            settleFirst
            momentId="overthinking"
            engaged={!!written || secs < 60}
            theraRef={written}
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
