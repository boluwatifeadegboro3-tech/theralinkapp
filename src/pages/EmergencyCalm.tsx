import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { X, Pause, Play, Check, ArrowUpRight, MessageCircle, Phone } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useNeedsRun } from '@/hooks/useNeedsRun';
import { useSay } from '@/i18n/plain';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useSmartBack } from '@/hooks/useSmartBack';
import calmPhoto from '@/assets/moments/panicky.webp';

type SequenceType = 'breathing' | 'grounding' | 'body-scan';

interface SequenceStep {
  instruction: string;
  /** Short line under the instruction. */
  sub?: string;
  /** Seconds; grounding steps have none and move on when the person taps Next. */
  duration?: number;
  breatheIn?: boolean;
  breatheOut?: boolean;
}

const BREATH_ROUNDS = 10;

const getSequences = (t: TFunction): Record<SequenceType, SequenceStep[]> => ({
  // In for four, out for six, with no breath-hold: holding the breath can
  // make panic and dizziness worse. Ten rounds is about two minutes.
  'breathing': Array.from({ length: BREATH_ROUNDS }, () => [
    { instruction: t('sequencePage.v2.breatheIn', 'Breathe in'), sub: t('sequencePage.v2.forFour', 'slowly, for 4'), duration: 4, breatheIn: true },
    { instruction: t('sequencePage.v2.breatheOut', 'Breathe out'), sub: t('sequencePage.v2.forSix', 'slowly, for 6'), duration: 6, breatheOut: true },
  ]).flat(),
  // Untimed: naming five things takes as long as it takes, especially mid-panic.
  'grounding': [
    { instruction: t('sequencePage.grounding.see'), sub: t('sequencePage.v2.senseSee', 'See') },
    { instruction: t('sequencePage.grounding.touch'), sub: t('sequencePage.v2.senseTouch', 'Touch') },
    { instruction: t('sequencePage.grounding.listen'), sub: t('sequencePage.v2.senseHear', 'Hear') },
    { instruction: t('sequencePage.grounding.smell'), sub: t('sequencePage.v2.senseSmell', 'Smell') },
    { instruction: t('sequencePage.grounding.taste'), sub: t('sequencePage.v2.senseTaste', 'Taste') },
  ],
  'body-scan': [
    { instruction: t('sequencePage.bodyScan.feet'), duration: 8 },
    { instruction: t('sequencePage.bodyScan.legs'), duration: 8 },
    { instruction: t('sequencePage.bodyScan.belly'), duration: 8 },
    { instruction: t('sequencePage.bodyScan.shoulders'), duration: 8 },
    { instruction: t('sequencePage.bodyScan.jaw'), duration: 7 },
    { instruction: t('sequencePage.bodyScan.forehead'), duration: 7 },
  ],
});

const isSequence = (v: string | null): v is SequenceType => v === 'breathing' || v === 'grounding' || v === 'body-scan';

export default function EmergencyCalm() {
  const { t } = useTranslation('emergency');
  const say = useSay();
  usePageMeta(PAGE_META.emergencyCalm);
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const reduceMotion = useReducedMotion();
  const breathScale = reduceMotion ? { small: 0.95, large: 1.03 } : { small: 0.85, large: 1.08 };
  const [searchParams] = useSearchParams();
  const startParam = searchParams.get('start');

  // Starts straight into breathing (or the exercise named in ?start=) instead
  // of a menu the person has to choose from before any guidance begins.
  const [selected, setSelected] = useState<SequenceType>(isSequence(startParam) ? startParam : 'breathing');
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [completed, setCompleted] = useState(false);
  // Seconds left in the current timed step; kept across a pause.
  const remainingRef = useRef(0);

  const start = (type: SequenceType) => {
    setSelected(type);
    setCurrentStep(0);
    setIsPlaying(true);
    setCompleted(false);
  };

  // Re-applies when ?start= changes while the page is already mounted
  // (React Router doesn't remount for a same-path query change).
  useEffect(() => {
    if (isSequence(startParam)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncs component state to the URL query param (an external system), not render-computable
      start(startParam);
    }
  }, [startParam]);

  const SEQUENCES = useMemo(() => getSequences(t), [t]);
  const sequence = SEQUENCES[selected];
  const step = currentStep < sequence.length ? sequence[currentStep] : null;
  const stepDuration = step?.duration ?? 0;
  const sequenceLength = sequence.length;

  const advance = () => {
    if (currentStep < sequenceLength - 1) setCurrentStep((prev) => prev + 1);
    else { setIsPlaying(false); setCompleted(true); }
  };

  // A new step (or exercise) starts its full time again.
  useEffect(() => {
    remainingRef.current = stepDuration;
  }, [currentStep, selected, stepDuration]);

  // Timed steps count down on their own and move on; pausing keeps the time left.
  useEffect(() => {
    if (!isPlaying || !stepDuration || completed) return;
    const timer = setInterval(() => {
      // Time with the screen off or the app in the background does not count.
      if (document.visibilityState === 'hidden') return;
      remainingRef.current -= 1;
      if (remainingRef.current <= 0) {
        clearInterval(timer);
        if (currentStep < sequenceLength - 1) setCurrentStep((prev) => prev + 1);
        else { setIsPlaying(false); setCompleted(true); }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, currentStep, stepDuration, sequenceLength, selected, completed]);

  const progress = completed ? 100 : Math.round((currentStep / sequenceLength) * 100);
  const tabs: { id: SequenceType; label: string }[] = [
    { id: 'breathing', label: t('sequencePage.v2.tabBreathe', 'Breathe') },
    { id: 'grounding', label: t('sequencePage.v2.tabGround', 'Ground') },
    { id: 'body-scan', label: t('sequencePage.v2.tabBody', 'Body') },
  ];

  // One of several things suggested together: on to the next, and how they feel is asked after the last.
  const run = useNeedsRun('breathing');
  const nextTry: SequenceType = selected === 'grounding' ? 'breathing' : 'grounding';
  const feelOptions = [
    { key: 'calmer', Icon: Check, title: t('sequencePage.v2.calmer', 'Calmer'), sub: t('sequencePage.v2.calmerSub', 'Back to where you were'), onClick: () => goBack() },
    {
      key: 'same', Icon: ArrowUpRight, title: t('sequencePage.v2.same', 'About the same'),
      sub: nextTry === 'grounding'
        ? t('sequencePage.v2.sameSubGround', 'Try grounding next, it works differently')
        : t('sequencePage.v2.sameSubBreathe', 'Try slow breathing next, it works differently'),
      onClick: () => start(nextTry),
    },
    { key: 'bad', Icon: MessageCircle, title: t('sequencePage.v2.stillBad', 'Still bad'), sub: t('sequencePage.v2.stillBadSub', 'Talk it through with Thera'), onClick: () => navigate('/thera?from=emergency_calm') },
    { key: 'unsafe', Icon: Phone, title: t('sequencePage.v2.notSafe', "I'm not safe"), sub: t('sequencePage.v2.notSafeSub', 'Get help now, people who can help today'), onClick: () => navigate('/get-help') },
  ];

  return (
    <main className="relative min-h-dvh overflow-hidden bg-forest text-primary-foreground">
      <img src={calmPhoto} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-forest/60 to-forest/85" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-7 pt-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => goBack()}
            aria-label={t('sequencePage.exitCalmingExercise')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          {!completed && (
            <div className="flex gap-1 rounded-full bg-primary-foreground/15 p-1" role="group" aria-label={t('sequencePage.v2.chooseExercise', 'Choose an exercise')}>
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={selected === tab.id}
                  onClick={() => start(tab.id)}
                  className={`whitespace-nowrap rounded-full px-2.5 py-1.5 min-[375px]:px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground ${selected === tab.id ? 'bg-primary-foreground text-forest' : 'text-primary-foreground/80'}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
          <div className="w-10 shrink-0" aria-hidden="true" />
        </div>

        {!completed && (
          <div className="mt-5 h-1 overflow-hidden rounded-full bg-primary-foreground/20" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label={t('sequencePage.v2.progress', 'Progress')}>
            <div className="h-full rounded-full bg-primary-foreground transition-[width] duration-700" style={{ width: `${progress}%` }} />
          </div>
        )}

        {completed && run ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary-foreground/15" aria-hidden="true"><Check className="h-7 w-7" /></span>
            <h1 className="font-serif text-3xl font-normal">{say('That one is done')}</h1>
            <button type="button" onClick={run.go} className="mt-8 min-h-[54px] w-full rounded-full bg-primary-foreground px-5 py-2.5 text-base font-semibold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2">{run.label}</button>
          </div>
        ) : completed ? (
          <div className="flex flex-1 flex-col pt-16 text-center">
            <h1 className="font-serif text-3xl font-normal">{t('sequencePage.v2.howNow', 'How do you feel now?')}</h1>
            <p className="mb-6 mt-2.5 text-[15px] text-primary-foreground/85">{t('sequencePage.v2.howNowSub', "Be honest, there's no wrong answer.")}</p>
            <div className="space-y-2.5 text-left">
              {feelOptions.map(({ key, Icon, title, sub, onClick }) => (
                <button
                  key={key}
                  type="button"
                  onClick={onClick}
                  className="flex w-full items-center gap-3.5 rounded-2xl bg-card p-4 text-card-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest/10" aria-hidden="true">
                    <Icon className="h-5 w-5 text-forest" />
                  </span>
                  <span>
                    <span className="block font-sans text-base font-semibold">{title}</span>
                    <span className="block text-[13px] text-muted-foreground">{sub}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            {selected === 'breathing' ? (
              <>
                <h1 className="sr-only">{t('sequencePage.v2.tabBreathe', 'Breathe')}</h1>
                <motion.div
                  key={currentStep}
                  className="flex h-60 w-60 flex-col items-center justify-center rounded-full border-2 border-primary-foreground/40 bg-primary-foreground/15 shadow-[0_0_0_24px_hsl(var(--primary-foreground)/0.06)]"
                  // Each breath starts from where the last one ended, so the circle visibly grows and shrinks.
                  // The circle is the breathing guide itself, so it still moves (more gently) when the device asks for less motion.
                  initial={{ scale: step?.breatheIn ? breathScale.small : breathScale.large }}
                  animate={!isPlaying ? undefined : { scale: step?.breatheIn ? breathScale.large : breathScale.small }}
                  transition={{ duration: stepDuration, ease: 'easeInOut' }}
                  aria-live="polite"
                >
                  <span className="font-serif text-3xl">{step?.instruction}</span>
                  <span className="mt-1.5 text-[15px] text-primary-foreground/85">{step?.sub}</span>
                </motion.div>
                <p className="mt-11 text-sm text-primary-foreground/85">
                  {t('sequencePage.v2.roundLine', 'Round {{current}} of {{total}} · About 2 minutes', { current: Math.min(Math.floor(currentStep / 2) + 1, BREATH_ROUNDS), total: BREATH_ROUNDS })}
                </p>
              </>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${selected}-${currentStep}`}
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -16 }}
                  transition={{ duration: 0.3 }}
                  className="px-2"
                  aria-live="polite"
                >
                  <p className="mb-3.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-primary-foreground/80">
                    {t('sequencePage.stepOf', { current: currentStep + 1, total: sequenceLength })}
                    {step?.sub ? ` · ${step.sub}` : ''}
                  </p>
                  <h1 className="font-serif text-3xl font-normal leading-snug">{step?.instruction}</h1>
                  {selected === 'grounding' && (
                    <p className="mt-4 text-[15px] text-primary-foreground/85">{t('sequencePage.v2.groundHint', 'Say them out loud or in your head. Take your time.')}</p>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        )}

        {!completed && (
          <div className="flex flex-col items-center gap-3.5">
            {selected === 'grounding' ? (
              <button
                type="button"
                onClick={advance}
                className="h-12 w-full rounded-full bg-primary-foreground text-base font-semibold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-forest"
              >
                {currentStep < sequenceLength - 1 ? t('sequencePage.v2.next', 'Next') : t('sequencePage.v2.done', 'Done')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? t('sequencePage.v2.pause', 'Pause') : t('sequencePage.v2.resume', 'Resume')}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-foreground text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-forest"
              >
                {isPlaying ? <Pause className="h-6 w-6" aria-hidden="true" /> : <Play className="h-6 w-6" aria-hidden="true" />}
              </button>
            )}
          </div>
        )}

        <p className="mt-4 text-center text-[13px] text-primary-foreground/85">
          {t('sequencePage.v2.inDanger', 'In danger right now?')}{' '}
          <Link to="/get-help" className="font-semibold underline underline-offset-4">{t('sequencePage.v2.getHelpNow', 'Get help now')}</Link>
        </p>
      </div>
    </main>
  );
}
