import { useEffect, useLayoutEffect, useRef, useState, type ElementType, type ReactNode } from 'react';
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
import { resumeStepFor, saveActiveActivity, clearActiveActivity } from '@/lib/activeActivity';
import { AlertTriangle } from 'lucide-react';

export interface GuidedStep {
  icon: ElementType;
  label: string;
  body: string;
  /** 'breath' shows a paced in/out guide; 'write' shows a text box. */
  kind?: 'breath' | 'write';
  /** Answer key saved with the person's writing (write steps only). */
  field?: string;
  placeholder?: string;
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
  finishLabel,
  doneText,
}: GuidedStepsMomentProps) {
  const { t } = useTranslation('moments');
  useMomentNavigate();
  const { user } = useAuth();
  const [stage, setStage] = useMomentState('stage', () => Math.min(resumeStepFor(momentId), steps.length - 1));
  const [answers, setAnswers] = useMomentState<Record<string, string>>('answers', {});
  const [engagedSteps, setEngagedSteps] = useMomentState<number[]>('engaged', []);
  const [done, setDone] = useMomentState('done', false);
  const [breathIn, setBreathIn] = useState(true);

  // Live stage, so a tap on a step card that is still fading out can never
  // advance (or finish) a second time.
  const stageRef = useRef(stage);
  useLayoutEffect(() => { stageRef.current = stage; }, [stage]);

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

  const finish = (nextEngaged: number[]) => {
    const written = Object.fromEntries(
      Object.entries(answers).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v),
    );
    if (user?.id && toolType && Object.keys(written).length > 0) {
      void saveToolEntry({ userId: user.id, toolType, entryData: written }).catch(() => { /* best-effort */ });
      const text = Object.values(written).join('\n');
      void import('@/lib/memory')
        .then(({ rememberFromText }) => rememberFromText({ text, source_type: 'tool_entry' }))
        .catch(() => { /* best-effort */ });
    }
    setEngagedSteps(nextEngaged);
    setDone(true);
  };

  const [listening, setListening] = useState(false);
  const advance = (fromStage: number, engaged: boolean) => {
    if (fromStage !== stageRef.current || done) return;
    const nextEngaged = engaged && !engagedSteps.includes(stage) ? [...engagedSteps, stage] : engagedSteps;
    if (isLast) finish(nextEngaged);
    else {
      setEngagedSteps(nextEngaged);
      setStage(stage + 1);
    }
  };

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
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <current.icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-[19px] leading-snug text-foreground">{current.label}</h2>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{current.body}</p>
                      <ListenToGuide compact key={`listen-${stage}`} autoPlay={listening} onStart={() => setListening(true)} onEnded={() => { if (current.kind !== 'write') advance(stage, true); }} guideId={`moment-${momentId}-${stage}`.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 80)} text={`${current.label}. ${current.body}`} />
                    </div>
                  </div>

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
                        onChange={(e) => setAnswers({ ...answers, [current.field!]: e.target.value.slice(0, MAX_WRITE) })}
                        className="min-h-[96px] resize-none rounded-2xl text-[15px]"
                      />
                      <p className="mt-1.5 text-[12px] text-muted-foreground">{t('newMoments.privateNote')}</p>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-col items-center gap-2">
                  <Button
                    type="button"
                    size="lg"
                    className="w-full max-w-xs rounded-full"
                    onClick={() => advance(stage, current.kind === 'write' ? fieldValue.trim().length > 0 : true)}
                  >
                    {isLast ? finishLabel : t('newMoments.doneNext')}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="rounded-full text-muted-foreground"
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
            <p className="font-display text-[22px] italic text-forest">{doneText}</p>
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
