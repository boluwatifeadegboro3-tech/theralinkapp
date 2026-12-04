import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ElementType, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { ListenToGuide } from '@/components/library/ListenToGuide';
import { MomentStepCounter } from '@/components/moments/MomentStepCounter';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { BreathingVisual } from '@/components/BreathingVisual';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { useAuth } from '@/lib/auth';
import { saveToolEntry } from '@/lib/toolEntry';
import { supabase } from '@/integrations/supabase/client';
import { isValidAppRoute } from '@/lib/appRoutes';
import { resumeStepFor, saveActiveActivity, clearActiveActivity } from '@/lib/activeActivity';
import { AlertTriangle, Pause, Play, ArrowRight } from 'lucide-react';
import { canAdvanceAfterNarration, momentPracticeDuration } from '@/lib/momentPractice';

export interface GuidedStep {
  icon: ElementType;
  label: string;
  body: string;
  /** 'breath' shows a paced in/out guide; 'write' shows a text box. */
  kind?: 'breath' | 'write' | 'choice';
  /** Answer key saved with the person's writing (write steps only). */
  field?: string;
  placeholder?: string;
  options?: string[];
  durationSeconds?: number;
}

export interface GuidedStepsMomentProps {
  /** Same id ACTION_POOLS, check_ins.moment_type and the Resume card use. */
  momentId: string;
  route: string;
  resumeTitle: string;
  /** user_tool_entries.tool_type for anything written (only saved when non-empty). */
  toolType?: string;
  headingPlain: string;
  headingEmphasis: string;
  subtitle: string;
  howItWorks: string;
  /** Shown above the steps, e.g. when a symptom needs urgent medical help. */
  safetyNote?: ReactNode;
  steps: GuidedStep[];
  finishLabel: string;
  doneText: string;
}

const BREATH_IN_MS = 4000;
const BREATH_OUT_MS = 6000;
const MAX_WRITE = 500;

/**
 * One-step-at-a-time Moment: a single card on screen, "Done, next" or
 * "Skip this step", then the shared "how do you feel now?" reflection.
 * Used by the newer Moments so they all read and behave the same way.
 */
export function GuidedStepsMoment({
  momentId,
  route,
  resumeTitle,
  toolType,
  headingPlain,
  headingEmphasis,
  subtitle,
  howItWorks,
  safetyNote,
  steps,
  doneText,
}: GuidedStepsMomentProps) {
  const { t } = useTranslation('moments');
  useMomentNavigate();
  const { user } = useAuth();
  const [stage, setStage] = useMomentState('stage', () => Math.min(resumeStepFor(momentId), steps.length - 1));
  const [answers, setAnswers] = useMomentState<Record<string, string>>('answers', {});
  const [engagedSteps, setEngagedSteps] = useMomentState<number[]>('engaged', []);
  const [done, setDone] = useMomentState('done', false);
  const [writingResponse, setWritingResponse] = useState<{ reflection: string; next_step?: { label: string; route: string }; severity?: number } | null>(null);
  const [breathIn, setBreathIn] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [paused, setPaused] = useState(false);
  const advancingRef = useRef(false);
  const practiceObserverRef = useRef<IntersectionObserver | null>(null);
  const practiceVisibleRef = useRef(false);

  // Live stage, so a tap on a step card that is still fading out can never
  // advance (or finish) a second time.
  const stageRef = useRef(stage);
  useLayoutEffect(() => { stageRef.current = stage; advancingRef.current = false; }, [stage]);

  const current = steps[Math.min(stage, steps.length - 1)];
  const isLast = stage >= steps.length - 1;

  useEffect(() => {
    if (done) clearActiveActivity(momentId);
    else if (stage > 0) saveActiveActivity({ id: momentId, title: resumeTitle, route, step: stage, total: steps.length });
  }, [stage, done, momentId, resumeTitle, route, steps.length]);

  useEffect(() => {
    if (done || current?.kind !== 'breath') return;
    let timer: ReturnType<typeof setTimeout>;
    let inhale = true;
    const tick = () => {
      setBreathIn(inhale);
      timer = setTimeout(() => { inhale = !inhale; tick(); }, inhale ? BREATH_IN_MS : BREATH_OUT_MS);
    };
    tick();
    return () => clearTimeout(timer);
  }, [current?.kind, done, stage]);

  const finish = async (nextEngaged: number[], answerSnapshot = answers) => {
    const written = Object.fromEntries(
      Object.entries(answerSnapshot).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v),
    );
    if (user?.id && toolType && Object.keys(written).length > 0) {
      setSaving(true);
      setSaveError(false);
      try {
        const result = await saveToolEntry({ userId: user.id, toolType, entryData: written });
        if (result.error) throw result.error;
        const entryId = result.data?.[0]?.id;
        // Respond to what they actually wrote; safety wording is decided on the server.
        if (entryId) {
          void supabase.functions.invoke('tool-entry-next-step', { body: { entry_id: entryId } })
            .then(({ data }) => { if (data && typeof data.reflection === 'string') setWritingResponse(data); })
            .catch(() => { /* the Moment still finishes without a reply */ });
        }
      } catch {
        setSaveError(true);
        setSaving(false);
        advancingRef.current = false;
        return;
      }
      setSaving(false);
      const text = Object.values(written).join('\n');
      void import('@/lib/memory')
        .then(({ rememberFromText }) => rememberFromText({ text, source_type: 'tool_entry' }))
        .catch(() => { /* best-effort */ });
    }
    setEngagedSteps(nextEngaged);
    setDone(true);
  };

  const [listening, setListening] = useState(false);
  const advance = (fromStage: number, engaged: boolean, answerSnapshot = answers) => {
    if (fromStage !== stageRef.current || done || advancingRef.current) return;
    advancingRef.current = true;
    const nextEngaged = engaged && !engagedSteps.includes(stage) ? [...engagedSteps, stage] : engagedSteps;
    if (isLast) void finish(nextEngaged, answerSnapshot);
    else {
      setEngagedSteps(nextEngaged);
      setStage(stage + 1);
    }
  };

  const advanceRef = useRef(advance);
  useLayoutEffect(() => { advanceRef.current = advance; });
  const practiceDuration = momentPracticeDuration(current?.kind, current?.durationSeconds);
  const duration = practiceDuration || (!current?.kind ? Math.max(12, Math.ceil((current?.body.split(/\s+/).length ?? 0) / 2.5)) : 0);
  const pausedRef = useRef(paused);
  useLayoutEffect(() => { pausedRef.current = paused; }, [paused]);
  const listeningRef = useRef(listening);
  useLayoutEffect(() => { listeningRef.current = listening; }, [listening]);
  // Attach when the incoming card actually mounts, not while the old card fades out.
  const practiceRef = useCallback((element: HTMLDivElement | null) => {
    practiceObserverRef.current?.disconnect();
    practiceVisibleRef.current = false;
    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') { practiceVisibleRef.current = true; return; }
    const observer = new IntersectionObserver(([entry]) => { practiceVisibleRef.current = entry?.isIntersecting === true; }, { threshold: 0.25 });
    practiceObserverRef.current = observer;
    observer.observe(element);
  }, []);
  useEffect(() => {
    if (done || !duration) return;
    // Count only time spent on the visible exercise; backgrounding cannot finish it.
    let elapsed = 0;
    // Each new step restarts its own countdown (the interval below is the external system).
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting the timer state as the countdown starts
    setPaused(false);
    setRemaining(duration);
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'hidden' || !practiceVisibleRef.current || pausedRef.current || (!practiceDuration && listeningRef.current)) return;
      elapsed += 1;
      setRemaining(Math.max(0, duration - elapsed));
      if (elapsed >= duration) {
        window.clearInterval(timer);
        advanceRef.current(stage, practiceDuration > 0);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, done, duration, practiceDuration]);

  const fieldValue = current?.field ? answers[current.field] ?? '' : '';
  const theraRef = Object.values(answers).map((v) => v.trim()).filter(Boolean).join(' · ');

  return (
    <MomentChrome>
      <AnimatePresence mode="wait">
        {!done ? (
          <SoftTransition key="active" intent="crisis" className="pt-4">
            <h1 className="font-display">
              {headingPlain} <em>{headingEmphasis}</em>
            </h1>
            <p className="mt-3 text-[14px] text-muted-foreground">{subtitle}</p>

            {safetyNote && (
              <div
                role="note"
                className="mt-5 flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-left text-[13px] text-foreground"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                <div>{safetyNote}</div>
              </div>
            )}

            <MomentHowTo>{howItWorks}</MomentHowTo>
            <MomentStepCounter
              step={Math.min(stage + 1, steps.length)}
              total={steps.length}
              color="hsl(var(--muted-foreground))"
              trackColor="hsl(var(--forest) / 0.12)"
              fillColor="hsl(var(--forest) / 0.7)"
            />

            <AnimatePresence mode="wait">
              <SoftTransition key={`step-${stage}`} intent="crisis">
                <div className="rounded-3xl border border-card-border bg-card px-5 py-6 text-left shadow-soft">
                  <div ref={practiceRef} className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <current.icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-[19px] leading-snug text-foreground">{current.label}</h2>
                    </div>
                  </div>
                  <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">{current.body}</p>
                  <ListenToGuide compact key={`listen-${stage}`} autoPlay={listening && !paused} onStart={() => setListening(true)} onEnded={() => { if (!pausedRef.current && canAdvanceAfterNarration(current.kind, current.durationSeconds)) advance(stage, false); }} guideId={`moment-${momentId}-${stage}`.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 80)} text={`${current.label}. ${current.body}`} />

                  {current.kind === 'breath' && (
                    <div className="mt-6 flex flex-col items-center">
                      <BreathingVisual
                        phase={breathIn ? 'inhale' : 'exhale'}
                        inhaleSeconds={BREATH_IN_MS / 1000}
                        exhaleSeconds={BREATH_OUT_MS / 1000}
                        restSize={96}
                        activeSize={150}
                      >
                        <span className="text-[13px] font-medium text-forest" aria-live="polite">
                          {breathIn ? t('newMoments.breatheIn') : t('newMoments.breatheOut')}
                        </span>
                      </BreathingVisual>
                    </div>
                  )}

                  {current.kind === 'write' && current.field && (
                    <div className="mt-5">
                      <label htmlFor={`${momentId}-${current.field}`} className="sr-only">{current.label}</label>
                      <Textarea
                        id={`${momentId}-${current.field}`}
                        value={fieldValue}
                        maxLength={MAX_WRITE}
                        rows={3}
                        placeholder={current.placeholder}
                        onChange={(e) => { const field = current.field; if (field) setAnswers({ ...answers, [field]: e.target.value.slice(0, MAX_WRITE) }); }}
                        className="min-h-[96px] resize-none rounded-2xl text-[15px]"
                      />
                      <p className="mt-1.5 text-[12px] text-muted-foreground">{t('newMoments.privateNote')}</p>
                    </div>
                  )}
                  {current.kind === 'choice' && current.field && (
                    <div className="mt-5 grid gap-2" role="group" aria-label={current.label}>
                      {current.options?.map((option) => (
                        <Button key={option} variant="outline" className="h-auto min-h-12 justify-start whitespace-normal py-3 text-left" disabled={saving} onClick={() => {
                          const field = current.field;
                          if (!field || advancingRef.current) return;
                          const nextAnswers = { ...answers, [field]: option };
                          setAnswers(nextAnswers);
                          advance(stage, true, nextAnswers);
                        }}>{option}</Button>
                      ))}
                    </div>
                  )}
                  {duration > 0 && <div className="mt-5 flex items-center justify-center gap-3">
                    <p role="timer" className="text-sm tabular-nums text-muted-foreground">{t('newMoments.secondsRemaining', { count: remaining, defaultValue: '{{count}} seconds' })}</p>
                    <Button variant="ghost" size="icon" aria-label={paused ? 'Resume step' : 'Pause step'} title={paused ? 'Resume step' : 'Pause step'} onClick={() => setPaused(value => !value)}>{paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}</Button>
                  </div>}
                </div>

                <div className="mt-6 flex flex-col items-center gap-2">
                  {saveError && <p role="alert" className="text-sm text-destructive">{t('newMoments.saveFailed', 'Your words are still here. Saving failed; please try again.')}</p>}
                  {current.kind !== 'choice' && (
                  <Button
                    type="button"
                    size="lg"
                    className="w-full max-w-xs rounded-full"
                    disabled={saving}
                    // Writing counts once something is written; a timed or breathing
                    // practice counts when the person says they did it; a reading
                    // step only moves on.
                    onClick={() => advance(stage, current.kind === 'write' ? fieldValue.trim().length > 0 : practiceDuration > 0)}
                  >
                    {saving
                      ? t('reflection.saving')
                      : isLast
                        ? t('newMoments.finish', 'Finish this Moment')
                        : practiceDuration > 0 || current.kind === 'write'
                          ? t('newMoments.doneNext')
                          : <>{t('newMoments.next', 'Next')}<ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" /></>}
                  </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    className="rounded-full text-muted-foreground"
                    disabled={saving}
                    onClick={() => advance(stage, false)}
                  >
                    {t('newMoments.skipStep')}
                  </Button>
                </div>
              </SoftTransition>
            </AnimatePresence>
          </SoftTransition>
        ) : (
          <SoftTransition key="done" intent="crisis" className="flex flex-1 flex-col items-center justify-center pt-8 text-center">
            <p className="font-display text-[22px] italic text-forest">{engagedSteps.length ? doneText : t('newMoments.paused', 'You can stop here. No need to force an exercise.')}</p>
            {writingResponse && (
              <div role="status" className={`mt-5 w-full max-w-md rounded-2xl border p-4 text-left ${writingResponse.severity && writingResponse.severity >= 4 ? 'border-destructive/40 bg-destructive/5' : 'border-card-border bg-card'}`}>
                <p className="text-[15px] leading-6 text-foreground">{writingResponse.reflection}</p>
                {writingResponse.next_step && isValidAppRoute(writingResponse.next_step.route) && (
                  <Link to={writingResponse.next_step.route} className={`mt-2 inline-block text-sm font-medium underline underline-offset-2 ${writingResponse.severity && writingResponse.severity >= 4 ? 'text-destructive' : 'text-forest'}`}>
                    {writingResponse.next_step.label}
                  </Link>
                )}
              </div>
            )}
            <MomentReflection
              momentId={momentId}
              theraRef={theraRef || undefined}
              engaged={engagedSteps.length > 0}
              pillBg="hsl(var(--card))"
              pillBorder="hsl(var(--forest) / 0.2)"
              pillText="hsl(var(--forest))"
              accentColor="hsl(var(--forest))"
            />
          </SoftTransition>
        )}
      </AnimatePresence>
    </MomentChrome>
  );
}

/** Deterministic urgent-help line used by the racing-heart Moment. */
export function UrgentHelpLine({ text, linkLabel }: { text: string; linkLabel: string }) {
  return (
    <p>
      {text}{' '}
      <Link to="/get-help" className="font-medium text-destructive underline underline-offset-2">
        {linkLabel}
      </Link>
    </p>
  );
}
