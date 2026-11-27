import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Users, MessageCircleHeart } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';

const INK = '#3a2c1d';
const SOFT = 'rgba(58,44,29,0.62)';

/** 06 · I'm lonely — warm cream-amber. The unsent letter is the primary tool. */
export default function Lonely() {
  usePageMeta({
    title: 'Feeling lonely',
    description:
      'A Moment for loneliness: write an unsent letter to the person you miss, then make one small connection in real life.',
  });
  const { t } = useTranslation('moments');
  const navigate = useMomentNavigate();
  const [letter, setLetter] = useMomentState('letter', '');
  const [writing, setWriting] = useMomentState('writing', false);
  const [done, setDone] = useMomentState('done', false);
  const { user } = useAuth();
  // Every step must be finished before "How are you feeling now?". Progress
  // survives a trip to Thera or Circles and back.
  const [completed, setCompleted] = useMomentState<string[]>('completed', []);
  const [askSave, setAskSave] = useMomentState('askSave', false);
  const [savingLetter, setSavingLetter] = useState(false);
  const [letterContext, setLetterContext] = useMomentState('letterContext', '');
  const [engaged, setEngaged] = useMomentState('engaged', false);
  const STEPS = ['letter', 'connection', 'thera'];
  const markDone = (id: string) => setCompleted((prev) => (prev.includes(id) ? prev : [...prev, id]));
  // Moves past a step without requiring it be done — resets any
  // in-progress sub-state for that step so returning later (the sequence
  // can't be reached again once marked done, but state should still be
  // clean if it somehow were) starts fresh rather than mid-write.
  const skipStep = (id: string) => {
    if (id === 'letter') { setWriting(false); setAskSave(false); setLetter(''); }
    markDone(id);
  };
  useEffect(() => {
    if (STEPS.every((s) => completed.includes(s))) {
      setDone(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completed]);
  const nextStep = STEPS.find((s) => !completed.includes(s));
  const finishLetter = async (save: boolean) => {
    if (save && user && letter.trim()) {
      setSavingLetter(true);
      try {
      const result = await supabase.from('check_ins').insert({
        user_id: user.id,
        entry_type: 'journal',
        mode: 'reflection',
        title: t('lonely.savedTitle', 'Unsent letter'),
        reflection_text: letter.trim().slice(0, 5000),
        feeling_tags: ['unsent_letter'],
      } as any);
      if (result.error) throw result.error;
      } catch {
        setSavingLetter(false);
        toast({ title: t('newMoments.saveFailed'), variant: 'destructive' });
        return;
      }
      import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: letter.trim(), source_type: 'journal' }));
      setSavingLetter(false);
    }
    setAskSave(false);
    setWriting(false);
    setLetterContext(letter.trim());
    if (letter.trim()) setEngaged(true);
    setLetter('');
    markDone('letter');
  };
  const card = {
    background: 'rgba(255,255,255,0.5)',
    border: '1px solid rgba(58,44,29,0.12)',
    color: INK,
  };

  return (
    <MomentChrome
      background="linear-gradient(180deg, #f6ead6 0%, #f0dfc4 55%, #f5e8d5 100%)"
      labelColor="rgba(58,44,29,0.42)"
    >
      <AnimatePresence mode="wait">
      {!done ? (
        <SoftTransition key="active" intent="crisis" className="pt-4">
          <h1 className="text-[26px] leading-tight" style={{ fontFamily: "var(--font-display)", color: INK }}>
            {t('lonely.headingPlain')} <em>{t('lonely.headingEmphasis')}</em>
          </h1>
          <p className="text-[13.5px] mt-2" style={{ color: SOFT }}>
            {t('lonely.subtitle')}
          </p>
          <p
            className="text-[14px] italic mt-5 mb-3"
            style={{ fontFamily: "var(--font-display)", color: 'rgba(58,44,29,0.8)' }}
          >
            “{t('lonely.quote')}”
          </p>
          <MomentHowTo>{t('lonely.howItWorks')}</MomentHowTo>

          {nextStep && (
            <div className="mb-3">
              <p className="text-[12.5px] mb-1.5" style={{ color: SOFT }}>
                {t('lonely.stepProgress', 'Step {{current}} of {{total}}', {
                  current: STEPS.indexOf(nextStep) + 1,
                  total: STEPS.length,
                })}
              </p>
              <Progress
                value={((STEPS.indexOf(nextStep) + 1) / STEPS.length) * 100}
                className="h-1 bg-[rgba(58,44,29,0.1)]"
                aria-label={t('lonely.stepProgress', 'Step {{current}} of {{total}}', {
                  current: STEPS.indexOf(nextStep) + 1,
                  total: STEPS.length,
                })}
              />
            </div>
          )}

          <AnimatePresence mode="wait">
          {nextStep === 'letter' && (
            askSave ? (
              <SoftTransition key="letter-askSave" intent="crisis">
              <div className="rounded-2xl p-4" style={card}>
                <p className="text-[14px]">{t('lonely.savePrompt', 'Save this letter to your history?')}</p>
                <p className="text-[12.5px] mt-1" style={{ color: SOFT }}>
                  {t('lonely.saveHint', "It will be marked as an unsent letter. Only you can see it.")}
                </p>
                <div className="flex gap-2 mt-3">
                  <button type="button" disabled={savingLetter} onClick={() => finishLetter(true)} className="flex-1 rounded-full py-2.5 text-[13px]" style={{ background: INK, color: '#f6ead6' }}>
                    {t('lonely.saveYes', 'Save to history')}
                  </button>
                  <button type="button" disabled={savingLetter} onClick={() => finishLetter(false)} className="flex-1 rounded-full py-2.5 text-[13px]" style={{ border: '1px solid rgba(58,44,29,0.18)', color: INK }}>
                    {t('lonely.saveNo', "Don't save")}
                  </button>
                </div>
              </div>
              </SoftTransition>
            ) : !writing ? (
              <SoftTransition key="letter-prompt" intent="crisis">
                <button
                  type="button"
                  onClick={() => setWriting(true)}
                  className="w-full rounded-2xl px-4 py-4 text-left flex items-start gap-3"
                  style={card}
                >
                  <Mail className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.5} />
                  <span>
                    <span className="block text-[14px]">{t('lonely.writeLetterTitle')}</span>
                    <span className="block text-[12.5px]" style={{ color: SOFT }}>
                      {t('lonely.writeLetterBody')}
                    </span>
                  </span>
                </button>
                <button type="button" onClick={() => skipStep('letter')} className="mt-2 text-[12.5px] underline" style={{ color: SOFT }}>
                  {t('lonely.skipStep', 'Skip this step')}
                </button>
              </SoftTransition>
            ) : (
              <SoftTransition key="letter-writing" intent="crisis">
              <div className="rounded-2xl p-4" style={card}>
                <p className="text-[13px] mb-2" style={{ color: SOFT }}>{t('lonely.dearPrefix')}</p>
                <textarea
                  autoFocus
                  value={letter}
                  onChange={(e) => setLetter(e.target.value)}
                  rows={8}
                  placeholder={t('lonely.letterPlaceholder')}
                  className="w-full rounded-xl p-3 text-[14px] bg-transparent outline-none resize-none"
                  style={{ border: '1px solid rgba(58,44,29,0.16)', color: INK }}
                />
                <button
                  type="button"
                  onClick={() => (letter.trim() ? setAskSave(true) : finishLetter(false))}
                  className="mt-3 w-full rounded-full py-2.5 text-[13px]"
                  style={{ background: 'rgba(58,44,29,0.1)', border: '1px solid rgba(58,44,29,0.18)', color: INK }}
                >
                  {t('lonely.keepItUnsent')}
                </button>
              </div>
              </SoftTransition>
            )
          )}

          {nextStep === 'connection' && (
            <SoftTransition key="connection" intent="crisis">
              <div className="rounded-2xl px-4 py-4 flex items-start gap-3" style={card}>
                <Users className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.5} />
                <div>
                  <p className="text-[14px]">{t('lonely.connectionTitle')}</p>
                  <p className="text-[12.5px]" style={{ color: SOFT }}>
                    {t('lonely.connectionBody')}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/circles')}
                    className="mt-2 text-[12.5px] underline"
                    style={{ color: '#8a5a20' }}
                  >
                    {t('lonely.sitInCircle')}
                  </button>
                  <button type="button" onClick={() => { setEngaged(true); markDone('connection'); }} className="mt-2 ml-4 text-[12.5px] underline" style={{ color: INK }}>
                    {t('lonely.didThis', 'I did this')}
                  </button>
                </div>
              </div>
              <button type="button" onClick={() => skipStep('connection')} className="mt-2 text-[12.5px] underline" style={{ color: SOFT }}>
                {t('lonely.skipStep', 'Skip this step')}
              </button>
            </SoftTransition>
          )}

          {nextStep === 'thera' && (
            <SoftTransition key="thera" intent="crisis">
              <button
                type="button"
                onClick={() => { markDone('thera'); navigate(letterContext ? `/thera?from=moment_lonely&ref=${encodeURIComponent(letterContext)}` : '/thera?from=moment_lonely'); }}
                className="w-full rounded-2xl px-4 py-4 text-left flex items-start gap-3"
                style={card}
              >
                <MessageCircleHeart className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.5} />
                <span>
                  <span className="block text-[14px]">{t('lonely.talkToThera')}</span>
                  <span className="block text-[12.5px]" style={{ color: SOFT }}>
                    {t('lonely.talkToTheraBody')}
                  </span>
                </span>
              </button>
              <button type="button" onClick={() => skipStep('thera')} className="mt-2 text-[12.5px] underline" style={{ color: SOFT }}>
                {t('lonely.skipStep', 'Skip this step')}
              </button>
            </SoftTransition>
          )}
          </AnimatePresence>

          <button type="button" onClick={() => setDone(true)} className="w-full mt-5 text-[12.5px] underline" style={{ color: SOFT }}>
            {t('lonely.enoughForNow')}
          </button>
        </SoftTransition>
      ) : (
        <SoftTransition key="done" intent="crisis" className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
          <p className="text-[22px] italic" style={{ fontFamily: "var(--font-display)", color: INK }}>
            {t('lonely.done')}
          </p>
          <MomentReflection
            settleFirst
            momentId="lonely"
            engaged={engaged}
            theraRef={letterContext}
            pillBg="rgba(255,255,255,0.55)"
            pillBorder="rgba(58,44,29,0.14)"
            pillText={INK}
            accentColor="hsl(var(--forest))"
          />
        </SoftTransition>
      )}
      </AnimatePresence>
    </MomentChrome>
  );
}
