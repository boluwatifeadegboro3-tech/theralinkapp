import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ElementType, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { useTranslation } from 'react-i18next';
import { useSay, withEmphasis } from '@/i18n/plain';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { ListenToGuide } from '@/components/library/ListenToGuide';
import type { GuestAnswer } from '@/components/moments/GuestMomentEnd';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { WhatYouGetBack, type GetBackResponse } from '@/components/moments/WhatYouGetBack';
import { BreathingVisual } from '@/components/BreathingVisual';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { useAuth } from '@/lib/auth';
import { noticeWriting } from '@/lib/crisisWatch';
import { TellTherapist, TherapistWillBeTold } from '@/components/moments/TherapistAlert';
import { saveToolEntry } from '@/lib/toolEntry';
import { supabase } from '@/integrations/supabase/client';
import { isValidAppRoute } from '@/lib/appRoutes';
import { resumeStepFor, saveActiveActivity, clearActiveActivity } from '@/lib/activeActivity';
import { AlertTriangle, Pause, Play, ArrowRight, Check, PenLine, MessageCircle } from 'lucide-react';
import { theraFromMoment } from '@/lib/momentContinuity';
import { lastWrittenStep, saveMomentNextStep } from '@/lib/rememberedMoment';
import { canAdvanceAfterNarration, momentPracticeDuration } from '@/lib/momentPractice';
import { variantFor, versionsFor } from '@/lib/momentVariants';
import { useMomentVersions } from '@/hooks/useMomentVersions';
import { matchOwnWords, orderStepsForChoice, OWN_SEPARATOR, stepsForAnswers } from '@/lib/momentChoice';
import { useOwnWordsMeaning } from '@/hooks/useOwnWordsMeaning';
import { CopyWords } from './CopyWords';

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
  /** Choice steps: a short "For …" tag per option (same order as options),
   * shown on the steps that serve it. */
  optionTags?: string[];
  /** Choice steps: words that link what someone writes in "Something else"
   * to an option (same order as options), so their own words shape the
   * steps exactly like a tapped option does. */
  optionKeywords?: string[][];
  /** Indices of the options (on the Moment's choice step) this step helps
   * most; those steps move to the front when the option is chosen. */
  forOption?: number[];
  /** Only include this step when one of these options is chosen. */
  onlyFor?: number[];
  /** Only include this step when an earlier choice step (`field`) was answered with one
   * of these options; `unanswered` also includes it when that question was skipped. */
  when?: { field: string; options: number[]; unanswered?: boolean };
  /** Choice steps: one answer only, with no "Something else". */
  single?: boolean;
  /** This step is for someone who needs a person: its only way on is Get help now. */
  getHelp?: boolean;
  /** With getHelp: a connected therapist gets a safety alert. Said before going on, and again once it is sent. */
  tellsTherapist?: boolean;
  /** Repeat the urgent-help note above this step. */
  urgent?: boolean;
  /** Advice, or writing that is not a plan: never listed under "You did", and Thera never asks later how it went. */
  notAPlan?: boolean;
  /** Label for the main button instead of "Done, next". */
  doneLabel?: string;
  /** Don't move on by reading time; wait for the person to tap (for steps
   * done at their own pace, like naming things around them). */
  waitForTap?: boolean;
  durationSeconds?: number;
  /** A rest the person may take with the phone away: real time counts, even with the screen off. */
  keepsTime?: boolean;
  /** Words ready to copy and send. */
  copyText?: string;
}

export interface GuidedStepsMomentProps {
  /** Same id ACTION_POOLS, check_ins.moment_type and the Resume card use. */
  momentId: string;
  route: string;
  resumeTitle: string;
  /** user_tool_entries.tool_type for anything written (only saved when non-empty). */
  toolType?: string;
  /** Save an entry only when something was written, not for tapped answers alone. */
  savesOnlyWriting?: boolean;
  headingPlain: string;
  headingEmphasis: string;
  /** Kept for existing Moments; the photo header now carries the heading only. */
  subtitle: string;
  /** Kept for existing Moments; no longer shown, to keep each screen short. */
  howItWorks: string;
  /** Shown above the steps, e.g. when a symptom needs urgent medical help. */
  safetyNote?: ReactNode;
  steps: GuidedStep[];
  /** Shown above "How are you now?", from what was picked (option numbers by field). */
  endNote?: (picked: Record<string, number[]>) => ReactNode;
  /** Kept for existing Moments; no longer shown. */
  finishLabel?: string;
  /** Kept for existing Moments; no longer shown. */
  doneText?: string;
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
  resumeTitle: englishTitle,
  toolType,
  savesOnlyWriting = false,
  headingPlain,
  headingEmphasis,
  safetyNote,
  endNote,
  steps: baseSteps,
}: GuidedStepsMomentProps) {
  const { t, i18n } = useTranslation('moments');
  const say = useSay();
  const resumeTitle = say(englishTitle);
  const momentNavigate = useMomentNavigate();
  const { user, loading: authLoading } = useAuth();
  const isGuest = !user && !authLoading;
  const [guestEnded, setGuestEnded] = useState<GuestAnswer | null>(null);
  // A fresh version of each step on every visit, chosen by what helped last time.
  const [savedVersions, setSavedVersions] = useMomentState<number[] | null>('versions', null);
  const { versions, lastHelped, isReturn } = useMomentVersions(momentId, baseSteps, savedVersions);
  const changesEachVisit = baseSteps.some((step, i) => versionsFor(momentId, i, step.kind) > 1);
  useEffect(() => { if (versions && !savedVersions) setSavedVersions(versions); }, [versions, savedVersions, setSavedVersions]);
  const allSteps = useMemo(
    () => baseSteps.map((step, i) => {
      const varied: GuidedStep = { ...step, ...(versions ? variantFor(momentId, i, versions[i] ?? 0, step.kind) : undefined) };
      return {
        ...varied,
        label: say(varied.label),
        body: say(varied.body),
        placeholder: varied.placeholder && say(varied.placeholder),
        doneLabel: varied.doneLabel && say(varied.doneLabel),
        copyText: varied.copyText && say(varied.copyText),
        options: varied.options?.map((option) => say(option)),
        optionTags: varied.optionTags?.map((tag) => say(tag)),
        // Counted on the English: Japanese, Chinese and Thai have no spaces to count.
        readingWords: varied.body.split(/\s+/).length,
      };
    }),
    [baseSteps, versions, momentId, say],
  );
  // Picked options and "Something else" words, per choice field.
  const [picked, setPicked] = useMomentState<Record<string, number[]>>('picked', {});
  const [ownWords, setOwnWords] = useMomentState<Record<string, string>>('own', {});
  const variedSteps = useMemo(() => stepsForAnswers(allSteps, picked), [allSteps, picked]);
  const gates = useMemo(() => new Set(allSteps.map((s) => s.when?.field)), [allSteps]);
  const choiceIndex = variedSteps.findIndex((s) => !gates.has(s.field) && s.kind === 'choice' && s.field && (s.optionTags || s.optionKeywords || variedSteps.some((x) => x.forOption || x.onlyFor)));
  const choiceStep = choiceIndex >= 0 ? variedSteps[choiceIndex] : undefined;
  const ownForChoice = choiceStep?.field ? ownWords[choiceStep.field] ?? '' : '';
  const keywordWritten = useMemo(() => matchOwnWords(ownForChoice, choiceStep?.optionKeywords), [ownForChoice, choiceStep]);
  // Written-in words with no keyword match are matched to the options by meaning.
  const meaningWritten = useOwnWordsMeaning(momentId, ownForChoice, choiceStep?.options, keywordWritten.length === 0);
  const chosen = useMemo(() => {
    if (!choiceStep?.field) return [];
    const tapped = picked[choiceStep.field] ?? [];
    const written = keywordWritten.length ? keywordWritten : meaningWritten;
    return [...tapped, ...written.filter((i) => !tapped.includes(i))];
  }, [choiceStep, picked, keywordWritten, meaningWritten]);
  const steps = useMemo(
    () => orderStepsForChoice(variedSteps, choiceIndex, chosen, choiceStep?.optionTags),
    [variedSteps, choiceIndex, chosen, choiceStep],
  );
  const [stage, setStage] = useMomentState('stage', () => Math.min(resumeStepFor(momentId), baseSteps.length - 1));
  const [answers, setAnswers] = useMomentState<Record<string, string>>('answers', {});
  const [engagedSteps, setEngagedSteps] = useMomentState<number[]>('engaged', []);
  // Coming back from writing or Thera lands on "How are you now?". Signed-out visitors
  // have no saved place, so the return address itself carries it.
  const [searchParams] = useSearchParams();
  const [done, setDone] = useMomentState('done', () => searchParams.get('reflect') === '1');
  const [writingResponse, setWritingResponse] = useState<GetBackResponse | null>(null);
  const [awaitingResponse, setAwaitingResponse] = useState(false);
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
  // How many steps there are depends on an answer still to come, so no number is given yet.
  const lengthUnknown = !done && steps.some((s, i) => i >= stage && s.single && !!s.field && !picked[s.field]?.length);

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
    // Thera can ask how the planned step went, next time they open a chat.
    if (user?.id) {
      const planned = lastWrittenStep(steps, answerSnapshot);
      if (planned) saveMomentNextStep(user.id, { route, title: resumeTitle, ...planned });
    }
    const written = Object.fromEntries(
      Object.entries(answerSnapshot).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v),
    );
    // Nothing is saved without an account, but crisis words still bring up human help.
    if (!user) noticeWriting(written);
    const worthSaving = savesOnlyWriting
      ? steps.some((s) => s.kind === 'write' && s.field && written[s.field]) || Object.values(ownWords).some((w) => w.trim())
      : Object.keys(written).length > 0;
    if (user?.id && toolType && worthSaving) {
      setSaving(true);
      setSaveError(false);
      try {
        const result = await saveToolEntry({ userId: user.id, toolType, entryData: written });
        if (result.error) throw result.error;
        const entryId = result.data?.[0]?.id;
        // Respond to what they actually wrote; safety wording is decided on the server.
        if (entryId) {
          setAwaitingResponse(true);
          void supabase.functions.invoke('tool-entry-next-step', { body: { entry_id: entryId, language: i18n.language } })
            .then(({ data }) => { if (data && typeof data.reflection === 'string') setWritingResponse(data as GetBackResponse); })
            .catch(() => { /* the Moment still finishes without a reply */ })
            .finally(() => setAwaitingResponse(false));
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
  const [openOwn, setOpenOwn] = useState<string | null>(null);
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
  const duration = practiceDuration || (!current?.kind && !current?.waitForTap ? Math.max(12, Math.ceil((current?.readingWords ?? 0) / 2.5)) : 0);
  const keepsTime = !!current?.keepsTime;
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
    let last = Date.now();
    // Each new step restarts its own countdown (the interval below is the external system).
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting the timer state as the countdown starts
    setPaused(false);
    setRemaining(duration);
    const timer = window.setInterval(() => {
      const now = Date.now();
      const passed = keepsTime ? Math.max(1, Math.round((now - last) / 1000)) : 1;
      last = now;
      if (keepsTime ? pausedRef.current : document.visibilityState === 'hidden' || !practiceVisibleRef.current || pausedRef.current || (!practiceDuration && listeningRef.current)) return;
      elapsed += passed;
      setRemaining(Math.max(0, duration - elapsed));
      if (elapsed >= duration) {
        window.clearInterval(timer);
        advanceRef.current(stage, practiceDuration > 0);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, done, duration, practiceDuration, keepsTime]);

  const fieldValue = current?.field ? answers[current.field] ?? '' : '';
  // Practices they actually did (not the question or writing steps), to remember what helped.
  const didLabels = engagedSteps
    .map((i) => steps[i])
    .filter((x) => x && x.kind !== 'choice' && x.kind !== 'write' && !x.notAPlan)
    // Only English starts these mid-sentence in lower case; German nouns, for one, keep their capital.
    .map((x) => (i18n.language.startsWith('en') ? x.label.charAt(0).toLowerCase() + x.label.slice(1) : x.label));
  /** What was picked plus their own words, saved and passed on the same way. */
  const choiceText = (field?: string) => {
    if (!field) return '';
    const step = steps.find((x) => x.field === field);
    const tapped = (picked[field] ?? []).map((i) => step?.options?.[i]).filter(Boolean) as string[];
    const own = (ownWords[field] ?? '').trim();
    return [...tapped, ...(own ? [own] : [])].join(OWN_SEPARATOR);
  };
  const theraRef = Object.values(answers).map((v) => v.trim()).filter(Boolean).join(' · ');

  return (
    <MomentChrome
      strongCrisisLink={guestEnded === 'worse'}
      hero={guestEnded ? undefined : {
        title: withEmphasis(say(`${headingPlain} <em>${headingEmphasis}</em>`)),
        // After the first step the photo shrinks to a slim bar so the step fills the screen.
        compact: done || stage > 0,
        kicker: done
          ? t('newMoments.kickerDone', { title: resumeTitle, defaultValue: '{{title}} · Done' })
          : lengthUnknown ? resumeTitle
          : stage > 0
            ? t('newMoments.kickerStep', { title: resumeTitle, current: Math.min(stage + 1, steps.length), total: steps.length, defaultValue: '{{title}} · Step {{current}} of {{total}}' })
            : t('newMoments.kicker', { title: resumeTitle, count: steps.length, defaultValue: '{{title}} · {{count}} short steps' }),
        step: done ? steps.length : Math.min(stage + 1, steps.length),
        total: lengthUnknown ? undefined : steps.length,
      }}
      hideCrisisLink={!!safetyNote && (stage === 0 || !!current.urgent) && !done}
    >
      <AnimatePresence mode="wait">
        {!done ? (
          <SoftTransition key="active" intent="crisis">
            {safetyNote && (stage === 0 || current.urgent) && (
              <div
                role="note"
                className="mb-4 flex items-start gap-2.5 rounded-2xl border border-destructive/25 bg-destructive/[0.06] px-4 py-2.5 text-left text-[13px] leading-5 text-foreground"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                <div>{safetyNote}</div>
              </div>
            )}

            {stage === 0 && isReturn && changesEachVisit && (
              <p role="note" className="mb-3 rounded-2xl bg-sage-pale/60 px-4 py-2.5 text-left text-[13.5px] leading-5 text-foreground">
                {lastHelped === 'worse' || lastHelped === 'same'
                  ? t('newMoments.returnDidNotHelp', 'Last time this did not help much, so today the steps are different, including how you settle your body.')
                  : lastHelped === 'better'
                    ? t('newMoments.returnHelped', 'Welcome back. Last time this helped, so the calming part stays the same and the rest is new.')
                    : t('newMoments.returnNew', 'Welcome back. The steps are a little different today.')}
              </p>
            )}
            <AnimatePresence mode="wait">
              <SoftTransition key={`step-${stage}`} intent="crisis">
                <div className="rounded-3xl border border-card-border bg-card px-5 py-6 text-center shadow-soft">
                  {'tag' in current && current.tag && (
                    <p className="mb-3"><span className="inline-block rounded-full bg-forest/[0.08] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-forest">{current.tag}</span></p>
                  )}
                  <div ref={practiceRef}>
                    <h2 className="font-display text-[23px] leading-tight text-foreground">{current.label}</h2>
                  </div>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">{current.body}</p>

                  {current.copyText && <CopyWords text={current.copyText} />}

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
                      <p className="mt-1.5 text-[12px] text-muted-foreground">{t('newMoments.whoSees', 'If you have a therapist, they only see this if you chose to share your writing.')}</p>
                    </div>
                  )}
                  {current.kind === 'choice' && current.field && (() => {
                    const field = current.field;
                    const mine = picked[field] ?? [];
                    const own = ownWords[field] ?? '';
                    const ownOpen = own.length > 0 || openOwn === field;
                    return (
                      <div className="mt-5 text-left">
                        {!current.single && current.body !== say('Pick any that fit.') && <p className="mb-2 text-center text-[13px] text-muted-foreground">{t('newMoments.pickAny', 'Pick any that fit.')}</p>}
                        <div className="grid gap-2" role="group" aria-label={current.label}>
                          {current.options?.map((option, oi) => {
                            const on = mine.includes(oi);
                            return (
                              <button
                                key={option}
                                type="button"
                                aria-pressed={on}
                                disabled={saving}
                                onClick={() => setPicked({ ...picked, [field]: on ? mine.filter((x) => x !== oi) : current.single ? [oi] : [...mine, oi] })}
                                className={`flex min-h-12 w-full items-center gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-left text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest ${on ? 'border-forest bg-forest/[0.06] text-foreground' : 'border-border bg-card text-foreground'}`}
                              >
                                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-[1.5px] ${on ? 'border-forest bg-forest text-primary-foreground' : 'border-border'}`} aria-hidden="true">
                                  {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                                </span>
                                {option}
                              </button>
                            );
                          })}
                          {current.single ? null : ownOpen ? (
                            <div>
                              <label htmlFor={`${momentId}-${field}-own`} className="mb-1.5 block text-[13px] font-semibold text-foreground">{t('newMoments.inYourWords', 'In your own words')}</label>
                              <Textarea
                                id={`${momentId}-${field}-own`}
                                value={own}
                                maxLength={MAX_WRITE}
                                rows={2}
                                ref={(el) => { if (el && openOwn === field && !own && document.activeElement !== el) el.focus(); }}
                                placeholder={t('newMoments.ownPlaceholder', 'What is it for you?')}
                                onChange={(e) => setOwnWords({ ...ownWords, [field]: e.target.value.slice(0, MAX_WRITE) })}
                                className="min-h-[72px] resize-none rounded-2xl text-[15px]"
                              />
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setOpenOwn(field)}
                              className="flex min-h-12 w-full items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-border px-4 py-3 text-left text-[15px] font-semibold text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                            >
                              <PenLine className="h-4 w-4" aria-hidden="true" />
                              {t('newMoments.somethingElse', 'Something else')}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                  {duration > 0 && current.kind !== 'breath' && (
                    <button
                      type="button"
                      onClick={() => setPaused((value) => !value)}
                      aria-label={paused ? say('Resume step') : say('Pause step')}
                      title={paused ? say('Resume step') : say('Pause step')}
                      className="relative mx-auto mt-5 flex h-[120px] w-[120px] items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                    >
                      <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden="true">
                        <circle cx="60" cy="60" r="54" fill="none" strokeWidth="7" className="stroke-muted" />
                        <circle cx="60" cy="60" r="54" fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-forest transition-[stroke-dashoffset] duration-1000 ease-linear" strokeDasharray={2 * Math.PI * 54} strokeDashoffset={2 * Math.PI * 54 * (1 - remaining / duration)} />
                      </svg>
                      <span role="timer" className="flex flex-col items-center">
                        <span className="font-display text-[32px] leading-none tabular-nums text-foreground">{paused ? <Play className="h-7 w-7" aria-hidden="true" /> : remaining > 120 ? `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}` : remaining}</span>
                        <span className="mt-1 text-[12px] text-muted-foreground">{paused ? t('newMoments.paused2', 'Paused') : remaining > 120 ? say('minutes') : t('newMoments.seconds', 'seconds')}</span>
                      </span>
                    </button>
                  )}
                  {duration > 0 && current.kind === 'breath' && (
                    <div className="mt-4 flex items-center justify-center gap-3">
                      <p role="timer" className="text-sm tabular-nums text-muted-foreground">{t('newMoments.secondsRemaining', { count: remaining, defaultValue: '{{count}} seconds' })}</p>
                      <Button variant="ghost" size="icon" aria-label={paused ? say('Resume step') : say('Pause step')} title={paused ? say('Resume step') : say('Pause step')} onClick={() => setPaused(value => !value)}>{paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}</Button>
                    </div>
                  )}
                  <div className="flex justify-center [&>div]:mt-3">
                    <ListenToGuide compact key={`listen-${stage}`} autoPlay={listening && !paused} onStart={() => setListening(true)} onEnded={() => { if (!pausedRef.current && canAdvanceAfterNarration(current.kind, current.durationSeconds)) advance(stage, false); }} guideId={`moment-${momentId}-${stage}`.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 80)} text={`${current.label}. ${current.body}`} language={i18n.language} />
                  </div>
                </div>

                {user && current.tellsTherapist && <TellTherapist />}
                {user && current.kind === 'choice' && steps.some((x) => x.tellsTherapist && x.when?.field === current.field && x.when?.options.some((o) => picked[current.field ?? '']?.includes(o))) && <TherapistWillBeTold />}
                {saveError && <p role="alert" className="mt-4 text-center text-sm text-destructive">{t('newMoments.saveFailed', 'Your words are still here. Saving failed; please try again.')}</p>}
                {current.getHelp ? (
                  <div className="mt-6 flex flex-col gap-3">
                    <Button asChild size="lg" className="h-14 w-full rounded-full text-[16px]"><Link to="/get-help">{say('Get help now')}</Link></Button>
                    <Button type="button" variant="ghost" className="rounded-full font-semibold text-muted-foreground" onClick={() => setStage(Math.max(0, stage - 1))}>{say('Back')}</Button>
                  </div>
                ) : <div className="mt-6 flex items-center gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    className="shrink-0 rounded-full px-5 font-semibold text-muted-foreground"
                    aria-label={t('newMoments.skipStep')}
                    disabled={saving}
                    onClick={() => advance(stage, false)}
                  >
                    {t('newMoments.skip', 'Skip')}
                  </Button>
                  <Button
                    type="button"
                    size="lg"
                    className="h-14 flex-1 rounded-full text-[16px]"
                    disabled={saving || (current.kind === 'choice' && !choiceText(current.field))}
                    onClick={() => {
                      if (current.kind === 'choice' && current.field) {
                        const nextAnswers = { ...answers, [current.field]: choiceText(current.field) };
                        setAnswers(nextAnswers);
                        advance(stage, true, nextAnswers);
                        return;
                      }
                      advance(stage, current.kind === 'write' ? fieldValue.trim().length > 0 : practiceDuration > 0 || !!current.waitForTap);
                    }}
                  >
                    {saving
                      ? t('reflection.saving')
                      : isLast
                        ? t('newMoments.finish', 'Finish this Moment')
                        : current.kind === 'choice'
                          ? t('newMoments.continue', 'Continue')
                          : current.doneLabel
                            ? current.doneLabel
                            : practiceDuration > 0 || current.kind === 'write'
                              ? t('newMoments.doneNext')
                              : <>{t('newMoments.next', 'Next')}<ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" /></>}
                  </Button>
                </div>}
                {!isGuest && (current.kind === 'choice' || current.kind === 'write') && (
                  <p className="mt-4 text-center text-[13px] text-muted-foreground">
                    {t('newMoments.ratherTalk', 'Rather talk it through?')}{' '}
                    <button
                      type="button"
                      onClick={() => {
                        const inProgress = current.kind === 'choice' ? choiceText(current.field) : fieldValue;
                        const soFar = [...Object.entries(answers).filter(([k]) => k !== current.field).map(([, v]) => v), inProgress]
                          .map((v) => v.trim()).filter(Boolean).join(' · ');
                        momentNavigate(theraFromMoment(momentId, resumeTitle, current.label, soFar));
                      }}
                      className="inline-flex items-center gap-1 font-semibold text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('newMoments.talkToThera', 'Talk to Thera')}
                    </button>
                  </p>
                )}
              </SoftTransition>
            </AnimatePresence>
          </SoftTransition>
        ) : (
          <SoftTransition key="done" intent="crisis" className={`flex flex-1 flex-col items-center text-center ${guestEnded ? '' : 'justify-center pt-8'}`}>
            {!engagedSteps.length && !isGuest && <p className="font-display text-[20px] italic text-forest">{t('newMoments.paused', 'You can stop here. No need to force an exercise.')}</p>}
            {endNote && (
              <div role="note" className="mx-auto mb-6 w-full max-w-md rounded-2xl border border-card-border bg-card px-4 py-3.5 text-left text-[15px] leading-relaxed text-foreground">{endNote(picked)}</div>
            )}
            <WhatYouGetBack response={writingResponse} loading={awaitingResponse} toolType={toolType} />
            <MomentReflection
              momentId={momentId}
              theraRef={theraRef || undefined}
              engaged={engagedSteps.length > 0}
              onGuestEnd={(answer) => { setGuestEnded(answer); window.scrollTo(0, 0); }}
              sessionDetail={{
                did: didLabels,
                // Each answer under the step that asked for it, in the order the steps came.
                wrote: steps.filter((x) => x.field && (answers[x.field] ?? '').trim()).map((x) => ({ label: x.label, value: answers[x.field as string] })),
              }}
              pillBg="hsl(var(--card))"
              pillBorder="hsl(var(--forest) / 0.2)"
              pillText="hsl(var(--forest))"
              accentColor="hsl(var(--forest))"
            />
            {didLabels.length > 0 && !isGuest && (
              <p className="mx-auto mt-5 w-full max-w-md rounded-2xl bg-forest/[0.07] px-4 py-3.5 text-left text-[14px] leading-relaxed text-foreground">
                <span className="font-semibold">{t('newMoments.youDid', 'You did:')}</span> {didLabels.join(', ')}.
              </p>
            )}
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
