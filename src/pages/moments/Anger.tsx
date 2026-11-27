import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useMomentWritingSave } from '@/hooks/useMomentWritingSave';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

const STEPS = ['move', 'write', 'underneath'];

export default function Anger() {
  usePageMeta({
    title: 'Anger is information',
    description:
      'A safe outlet for anger: 90 seconds of movement and breath, writing saved only when you choose to continue, and a look at what sits underneath.',
  });
  const { t } = useTranslation('moments');
  const navigate = useMomentNavigate();
  const { save, saving } = useMomentWritingSave('anger_vent');
  const [completed, setCompleted] = useMomentState<string[]>('completed', []);
  const [done, setDone] = useMomentState('done', false);
  const [seconds, setSeconds] = useState(90);
  const [underneath, setUnderneath] = useMomentState('underneath', '');
  const [vent, setVent] = useMomentState('vent', '');
  const tickRef = useRef<number | null>(null);
  const [moveDone, setMoveDone] = useState(false);
  const [moveStopped, setMoveStopped] = useState(false);

  const markDone = (id: string) => setCompleted((prev) => (prev.includes(id) ? prev : [...prev, id]));
  const skipStep = (id: string) => markDone(id);

  useEffect(() => {
    if (STEPS.every((s) => completed.includes(s))) setDone(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completed]);

  const nextStep = STEPS.find((s) => !completed.includes(s));

  // Previously this textarea's content was pure local state, discarded the
  // instant the person left this screen — never saved, never visible again,
  // same gap already fixed for the Overthinking moment's own "write it
  // down" step.
  const persistVent = (text: string) => save({ thought: text });

  const MOVE_PROMPTS = [
    t('anger.movePrompt1'), t('anger.movePrompt2'), t('anger.movePrompt3'),
    t('anger.movePrompt4'), t('anger.movePrompt5'),
  ];
  const UNDERNEATH_WORDS = [
    t('anger.underneathWord1'), t('anger.underneathWord2'), t('anger.underneathWord3'),
    t('anger.underneathWord4'), t('anger.underneathWord5'), t('anger.underneathWord6'),
  ];

  useEffect(() => {
    if (nextStep !== 'move') return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets timer state paired with starting a real external side effect (setInterval) below, not derivable during render
    setSeconds(90);
    setMoveDone(false);
    setMoveStopped(false);
    tickRef.current = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          if (tickRef.current !== null) window.clearInterval(tickRef.current);
          setMoveDone(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [nextStep]);

  useEffect(() => {
    if (moveDone) markDone('move');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moveDone]);

  const noiseSvg = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.6 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>`;

  const skipLinkStyle = { color: 'hsl(var(--forest) / 0.65)' } as const;

  return (
    <MomentChrome
      background="linear-gradient(180deg, #c4623a 0%, #a85a3e 100%)"
      labelColor="hsl(var(--forest) / 0.6)"
      crisisColor="hsl(var(--forest) / 0.7)"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `url("${noiseSvg}")`,
          backgroundSize: '200px 200px',
          opacity: 0.4,
          mixBlendMode: 'overlay',
        }}
      />

      {!done && nextStep && (
        <div className="relative z-10 pt-4 px-6">
          <p className="text-[12.5px] text-center mb-1.5" style={{ color: 'hsl(var(--forest) / 0.65)' }}>
            {t('anger.stepProgress', 'Step {{current}} of {{total}}', {
              current: STEPS.indexOf(nextStep) + 1,
              total: STEPS.length,
            })}
          </p>
          <Progress
            value={((STEPS.indexOf(nextStep) + 1) / STEPS.length) * 100}
            className="h-1 bg-[hsl(var(--forest) / 0.15)]"
            aria-label={t('anger.stepProgress', 'Step {{current}} of {{total}}', {
              current: STEPS.indexOf(nextStep) + 1,
              total: STEPS.length,
            })}
          />
        </div>
      )}

      <AnimatePresence mode="wait">
      {nextStep === 'move' && (
        <SoftTransition key="move" intent="crisis" className="relative z-10 flex-1 flex flex-col items-center justify-center text-center pt-2">
          <h1 className="text-[26px] leading-tight font-light mb-2 px-6" style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest))' }}>
            {t('anger.moveHeading', 'Let the anger move through your body')}
          </h1>
          <p className="text-[14px] mb-6 px-8 max-w-sm" style={{ color: 'hsl(var(--forest) / 0.8)' }}>
            {t('anger.moveIntro', 'For 90 seconds, follow each prompt below. The anger has somewhere to go, so it does not have to come out at anyone.')}
          </p>
          {!moveDone && !moveStopped && (
            <MomentHowTo>{t('anger.howItWorks')}</MomentHowTo>
          )}
          <p
            className="text-[18px] italic mb-6"
            style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest))' }}
          >
            {moveDone ? t('anger.restBreathe') : MOVE_PROMPTS[Math.floor((90 - seconds) / 18) % MOVE_PROMPTS.length]}
          </p>
          {!moveDone && !moveStopped && (
            <div
              className="text-[64px] font-medium mb-6"
              style={{ fontFamily: "'DM Mono', monospace", color: 'hsl(var(--forest))' }}
            >
              {String(seconds).padStart(2, '0')}
            </div>
          )}
          {!moveDone && !moveStopped && (
            <>
              <button
                type="button"
                onClick={() => { setMoveStopped(true); markDone('move'); }}
                className="px-5 py-2 rounded-full text-[12px] mb-5"
                style={{
                  background: 'hsl(var(--forest) / 0.15)',
                  border: '1px solid hsl(var(--forest) / 0.3)',
                  color: 'hsl(var(--forest))',
                }}
              >
                {t('anger.stop')}
              </button>
              <button type="button" onClick={() => skipStep('move')} className="text-[12px] underline-offset-4 hover:underline" style={skipLinkStyle}>
                {t('anger.skipStep', 'Skip this step')}
              </button>
            </>
          )}
        </SoftTransition>
      )}

      {nextStep === 'write' && (
        <SoftTransition key="write" intent="crisis" className="relative z-10 mt-3">
          <p className="text-[12px] mb-3" style={{ color: 'hsl(var(--forest) / 0.75)' }}>
            {t('anger.writeDisclaimer')}
          </p>
          <textarea
            autoFocus
            value={vent}
            maxLength={5000} onChange={(e) => setVent(e.target.value)}
            placeholder={t('anger.writePlaceholder')}
            rows={10}
            className="w-full rounded-2xl p-4 outline-none resize-none"
            style={{
              background: 'hsl(var(--forest) / 0.95)',
              color: 'hsl(var(--ink))',
              fontFamily: "var(--font-sans)",
            }}
          />
          <button
            type="button"
            disabled={saving} onClick={async () => { if (await persistVent(vent)) markDone('write'); }}
            className="w-full mt-3 py-3 rounded-full text-[13px] font-medium"
            style={{ background: 'hsl(var(--forest))', color: 'hsl(var(--cream))' }}
          >
            {t('anger.imDone')}
          </button>
          <div className="flex items-center justify-between mt-3">
            <button
              type="button"
              onClick={() => skipStep('write')}
              className="text-[12px] underline-offset-4 hover:underline"
              style={skipLinkStyle}
            >
              {t('anger.skipStep', 'Skip this step')}
            </button>
          </div>
        </SoftTransition>
      )}

      {nextStep === 'underneath' && (
        <SoftTransition key="underneath" intent="crisis" className="relative z-10 mt-3">
          <p
            className="text-[20px] italic mb-3"
            style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest))' }}
          >
            {t('anger.underneathHeading')}
          </p>
          <div className="space-y-2">
            {UNDERNEATH_WORDS.map((w) => (
              <Button
                key={w}
                variant={underneath === w ? 'default' : 'outline'}
                aria-pressed={underneath === w}
                onClick={() => setUnderneath(underneath === w ? '' : w)}
                className="h-auto w-full justify-start px-4 py-3 text-left"
                style={{
                  background: 'hsl(var(--forest) / 0.12)',
                  border: '1px solid hsl(var(--forest) / 0.2)',
                  color: 'hsl(var(--forest))',
                  fontFamily: "var(--font-display)",
                  fontSize: '16px',
                }}
              >
                {w}
              </Button>
            ))}
          </div>
          <p
            className="text-[12px] mt-4 italic text-center"
            style={{ color: 'hsl(var(--forest) / 0.7)', fontFamily: "var(--font-display)" }}
          >
            {t('anger.namingEnough')}
          </p>
          <button
            type="button"
            disabled={saving} onClick={async () => { if (await save({ feeling: underneath })) markDone('underneath'); }}
            className="w-full mt-4 py-3 rounded-full text-[13px] font-medium"
            style={{ background: 'hsl(var(--forest))', color: 'hsl(var(--cream))' }}
          >
            {t('anger.imDone')}
          </button>
        </SoftTransition>
      )}

      {done && (
        <SoftTransition key="done" intent="crisis" className="relative z-10 flex-1 flex flex-col items-center justify-center pt-4">
          <MomentReflection
            momentId="anger"
            engaged={seconds < 90 || !!vent.trim() || !!underneath}
            theraRef={[vent, underneath].filter(Boolean).join(' · ')}
            textColor="hsl(var(--forest) / 0.9)"
            pillBg="hsl(var(--forest) / 0.15)"
            pillBorder="hsl(var(--forest) / 0.35)"
            pillText="hsl(var(--forest))"
            accentColor="hsl(var(--forest))"
          />
        </SoftTransition>
      )}
      </AnimatePresence>
    </MomentChrome>
  );
}
