import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';

const CREAM = '#f7efe4';
const SOFT = 'rgba(247,239,228,0.62)';

/** 04 · I'm overthinking — deep amber, expanding rings, externalise then interrupt. */
export default function Overthinking() {
  usePageMeta({ title: 'Overthinking. Theralink', description: '' });
  const { t } = useTranslation('moments');
  const navigate = useMomentNavigate();
  const { user } = useAuth();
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
    if (!text) return;
    setWritten(text);
    if (!user?.id) return;
    try {
      await supabase.from('user_tool_entries').insert({
        user_id: user.id,
        tool_type: 'overthinking_reset',
        entry_data: { thought: text },
      });
    } catch { /* best-effort — never block the exercise on this */ }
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
    background: 'rgba(247,239,228,0.1)',
    border: '1px solid rgba(247,239,228,0.24)',
    color: CREAM,
  };

  return (
    <MomentChrome
      darkText
      background="linear-gradient(180deg, #3a2413 0%, #4d3118 55%, #35210f 100%)"
    >
      {phase === 'capture' && (
        <div className="pt-4 pb-10">
          <p className="text-[11px] uppercase mb-3" style={{ color: SOFT, letterSpacing: '2px' }}>
            {t('overthinking.stepOf', { n: 1, total: 3, defaultValue: 'Step {{n}} of {{total}}' })}
          </p>
          <h1 className="text-[26px] leading-tight" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
            {t('overthinking.headingPlain')} <em>{t('overthinking.headingEmphasis')}</em>
          </h1>
          <p className="text-[13.5px] mt-2" style={{ color: SOFT }}>
            {t('overthinking.subtitle')}
          </p>
          <p
            className="text-[14px] italic mt-5 mb-4"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'rgba(247,239,228,0.82)' }}
          >
            “{t('overthinking.quote')}”
          </p>
          <MomentHowTo>{t('overthinking.howItWorks')}</MomentHowTo>
          <textarea
            autoFocus
            value={thought}
            onChange={(e) => setThought(e.target.value)}
            rows={6}
            placeholder={t('overthinking.placeholder')}
            className="w-full rounded-2xl p-4 text-[14px] bg-transparent outline-none resize-none"
            style={{ border: '1px solid rgba(247,239,228,0.2)', color: CREAM }}
          />
          <button
            type="button"
            disabled={!thought.trim()}
            onClick={async () => { await persistThought(); setSecs(60); setDoneReason('break'); setPhase('break'); }}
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
        </div>
      )}

      {phase === 'underneath' && (
        <div className="pt-6 pb-10">
          <p className="text-[11px] uppercase mb-3" style={{ color: SOFT, letterSpacing: '2px' }}>
            {t('overthinking.stepOf', { n: 3, total: 3, defaultValue: 'Step {{n}} of {{total}}' })}
          </p>
          {written && (
            <div className="mb-4 px-4 py-3 rounded-xl" style={{ background: 'rgba(247,239,228,0.06)', border: '1px solid rgba(247,239,228,0.16)' }}>
              <p className="text-[10px] uppercase mb-1" style={{ color: SOFT, letterSpacing: '1.5px' }}>{t('overthinking.writtenLabel')}</p>
              <p className="text-[13px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>“{written}”</p>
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
        </div>
      )}

      {phase === 'break' && (
        <div className="flex-1 flex flex-col items-center justify-center min-h-[420px] text-center">
          {written && (
            <div className="max-w-xs mb-6 px-4 py-3 rounded-xl" style={{ background: 'rgba(247,239,228,0.06)', border: '1px solid rgba(247,239,228,0.16)' }}>
              <p className="text-[10px] uppercase mb-1" style={{ color: SOFT, letterSpacing: '1.5px' }}>{t('overthinking.writtenLabel')}</p>
              <p className="text-[13px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>“{written}”</p>
            </div>
          )}
          <p className="text-[11px] uppercase mb-4" style={{ color: SOFT, letterSpacing: '2px' }}>{t('overthinking.stepOf', { n: 2, total: 3, defaultValue: 'Step {{n}} of {{total}}' })} · {t('overthinking.circuitBreakLabel')}</p>
          <p className="text-[26px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
            {BREAK_STEPS[stepIdx]}
          </p>
          <p className="text-[30px] mt-6" style={{ fontFamily: "'DM Mono', monospace", color: CREAM }}>{secs}</p>
          <button type="button" onClick={() => setPhase('underneath')} className="mt-6 text-[12.5px] underline" style={{ color: SOFT }}>
            {t('overthinking.thatsEnough')}
          </button>
        </div>
      )}

      {phase === 'done' && (
        <div className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
          {/* Previously only shown during the break countdown, then gone by
              the time the person reached this screen — so circuit break's
              "loop is broken" message read as generic, disconnected from
              what they'd actually just written, which is what made it feel
              like nothing happened with it. Now it stays visible through to
              the end, whichever path got them here. */}
          {written && (
            <div className="max-w-xs mb-6 px-4 py-3 rounded-xl" style={{ background: 'rgba(247,239,228,0.06)', border: '1px solid rgba(247,239,228,0.16)' }}>
              <p className="text-[10px] uppercase mb-1" style={{ color: SOFT, letterSpacing: '1.5px' }}>{t('overthinking.writtenLabel')}</p>
              <p className="text-[13px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>“{written}”</p>
            </div>
          )}
          <p className="text-[22px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
            {t(`overthinking.${doneReason === 'save' ? 'savedHeading' : doneReason === 'underneath' ? 'underneathHeading' : 'done'}`)}
          </p>
          <p className="text-[13px] mt-1.5" style={{ color: SOFT }}>
            {t(`overthinking.${doneReason === 'save' ? 'savedBody' : doneReason === 'underneath' ? 'underneathBody' : 'doneBody'}`)}
          </p>
          {/* Writing it down and doing the breathing exercise were previously
              either/or: picking "save" or "what's underneath" meant the
              circuit break was gone for good, with no way back to it from
              here. Offering it now means a person can still do both. */}
          {doneReason !== 'break' && (
            <button
              type="button"
              onClick={() => { setSecs(60); setDoneReason('break'); setPhase('break'); }}
              className="mt-5 rounded-full px-5 py-2.5 text-[13px]"
              style={pill}
            >
              {t('overthinking.tryExerciseNow')}
            </button>
          )}
          <MomentReflection
            momentId="overthinking"
            theraRef={written}
            pillBg="rgba(247,239,228,0.08)"
            pillBorder="rgba(247,239,228,0.22)"
            pillText={CREAM}
            accentColor="#a5701f"
          />
        </div>
      )}
    </MomentChrome>
  );
}
