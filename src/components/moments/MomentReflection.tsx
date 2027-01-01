import { AnotherMoment } from './AnotherMoment';
import { mainButton } from '@/components/layout/StepParts';
import { useNeedsRun } from '@/hooks/useNeedsRun';
import { cn } from '@/lib/utils';
import { useReading } from '@/hooks/useReading';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { toast } from '@/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { ArrowRight, LifeBuoy, Phone } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { CompletionCheck } from '@/components/CompletionCheck';
import { supabase } from '@/integrations/supabase/client';
import { saveMomentCheckIn } from '@/lib/momentCheckIn';
import { saveToolEntry } from '@/lib/toolEntry';
import { getRecommendedActions } from '@/lib/momentRecommendations';
import { useAuth } from '@/lib/auth';
import { useMomentClose } from '@/hooks/useMomentClose';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';
import { useActionCompletion } from '@/hooks/useActionCompletion';
import { completeFocusRecommendation } from '@/lib/focusActionPlan';
import { advanceRightNowSequence } from '@/lib/rightNowSequence';
import { clearMomentState, withMomentReturn } from '@/lib/momentContinuity';
import { GuestMomentEnd, type GuestAnswer } from '@/components/moments/GuestMomentEnd';
import { SettleBreath } from './SettleBreath';
import { BringToSessionButton } from '@/components/session/BringToSessionButton';
import { buildSessionTopicDetail } from '@/lib/sessionTopics';
import { getMomentFollowUps } from '@/lib/momentPractice';

interface MomentReflectionProps {
  momentId: string;
  /** What the person wrote on this moment's own screen, if any — forwarded
   * onto the pooled "Talk to Thera" action's URL so Thera has it as context,
   * the same way each moment's own explicit Talk-to-Thera link already does. */
  theraRef?: string;
  textColor?: string;
  pillBg?: string;
  pillBorder?: string;
  pillText?: string;
  accentColor?: string;
  /**
   * False when the person skipped this step's activity (e.g. pressed
   * "Stop" before moving, "That's enough" before a single breath). A
   * skipped step must not be marked done in the person's focus plan and
   * must not advance the Right Now sequence — that would invent progress.
   */
  engaged?: boolean;
  /** Offer three guided breaths before asking how they feel, so writing-based
   * Moments still end with the body settling. */
  settleFirst?: boolean;
  /** What they did and wrote in this Moment, so "Bring to my next session" can save it in detail. */
  /** Called when a visitor without an account reaches the end, so the Moment can clear the screen around it. */
  onGuestEnd?: (answer: GuestAnswer) => void;
  sessionDetail?: { did?: string[]; wrote?: { label: string; value: string }[] };
}

type Answer = 'better' | 'same' | 'worse';

interface NextAction {
  /** Stable id, translated at render time via moments:actions.<momentId>.<key>.{label,body},
   * unless rawLabel is set (see below). */
  key: string;
  /** In-app destination. Omitted for off-app, real-life actions. */
  to?: string;
  /** Set only on a rules-based recommendation (momentRecommendations.ts) --
   * Library guide content is English-only today, so its own label is used
   * directly instead of the per-moment i18n lookup every static pool entry
   * uses. */
  rawLabel?: string;
  rawBody?: string;
  isLibraryGuide?: boolean;
}

/**
 * Pool of next actions offered when the user says "same" or "worse". Mixes
 * in-app tools with real, off-app actions (which render without a link —
 * there's nothing to click through to). Kept per-moment so the suggestion
 * stays relevant to what they're actually experiencing. Label/body text
 * lives in the moments translation namespace, keyed by momentId + key.
 */
export const ACTION_POOLS: Record<string, NextAction[]> = {
  spiralling: [
    { key: 'coldWater' },
    { key: 'stepOutside' },
    { key: 'coldReset', to: '/tools/cold-reset' },
    { key: 'callSomeone' },
    { key: 'tryGrounding', to: '/moments/ground' },
    { key: 'talkToThera', to: '/thera?from=moment_spiralling' },
  ],
  overwhelmed: [
    { key: 'stepOutside' },
    { key: 'drinkWater' },
    { key: 'stretch' },
    { key: 'tryGrounding', to: '/moments/ground' },
    { key: 'writeLine', to: '/journal/new' },
    { key: 'talkToThera', to: '/thera?from=moment_overwhelmed' },
  ],
  ground: [
    { key: 'holdCold' },
    { key: 'pressFeet' },
    { key: 'nameSounds' },
    { key: 'coldWaterTool', to: '/tools/cold-reset' },
    { key: 'slowerBreathing', to: '/emergency-calm?start=breathing' },
    { key: 'talkToThera', to: '/thera?from=moment_ground' },
  ],
  faraway: [
    { key: 'holdTexture' },
    { key: 'sayNameDate' },
    { key: 'splashWater' },
    { key: 'slowBodyScan', to: '/emergency-calm?start=body-scan' },
    { key: 'stepOutside' },
    { key: 'talkToThera', to: '/thera?from=moment_faraway' },
  ],
  anger: [
    { key: 'shakeHands' },
    { key: 'stepOutside' },
    { key: 'moveBody' },
    { key: 'drinkWater' },
    { key: 'writeCantSay', to: '/journal/new?prompt=What%20I%20couldn%27t%20say' },
    { key: 'talkToThera', to: '/thera?from=moment_anger' },
  ],
  grief: [
    { key: 'sitWithPhoto' },
    { key: 'stepOutside' },
    { key: 'writeToThem', to: '/journal/new?prompt=Unsent%20letter' },
    { key: 'callSomeone' },
    { key: 'talkToThera', to: '/thera?from=moment_grief' },
  ],
  cant_sleep: [
    { key: 'letThoughtsOut', to: '/journal/new?prompt=What%20is%20still%20awake%20in%20my%20head' },
    { key: 'scanBody' },
    { key: 'getUp' },
    { key: 'breathe478', to: '/emergency-calm?start=breathing' },
    { key: 'talkToThera', to: '/thera?from=moment_cant_sleep' },
  ],
  numb: [
    { key: 'holdColdTextured' },
    { key: 'nameSound' },
    { key: 'moveSlowly' },
    { key: 'writeLine', to: '/journal/new' },
    { key: 'talkToThera', to: '/thera?from=moment_numb' },
  ],
  anxious: [
    { key: 'parkWorry', to: '/tools?tool=park-the-worry' },
    { key: 'writeWorry', to: '/journal/new' },
    { key: 'stepOutside' },
    { key: 'tryGrounding', to: '/moments/ground' },
    { key: 'talkToThera', to: '/thera?from=moment_anxious' },
  ],
  overthinking: [
    { key: 'circuitBreak' },
    { key: 'writeLoop', to: '/journal/new' },
    { key: 'setTimeSlot' },
    { key: 'doTask' },
    { key: 'talkToThera', to: '/thera?from=moment_overthinking' },
  ],
  low: [
    { key: 'oneActOfCare' },
    { key: 'nameWeight', to: '/journal/new?prompt=Today%27s%20weight%20in%20one%20word' },
    { key: 'messagePerson' },
    { key: 'writeWhatHelps', to: '/journal/new' },
    { key: 'talkToThera', to: '/thera?from=moment_low' },
  ],
  lonely: [
    { key: 'writeLetter', to: '/journal/new?prompt=An%20unsent%20letter%20to%20someone%20I%20miss' },
    { key: 'sendMessage' },
    { key: 'beAroundPeople' },
    { key: 'reachOutTool', to: '/tools?tool=reach-out' },
    { key: 'talkToThera', to: '/thera?from=moment_lonely' },
  ],
  panicky: [
    { key: 'pressFeet' },
    { key: 'tryGrounding', to: '/moments/ground' },
    { key: 'talkToThera', to: '/thera?from=moment_panicky' },
  ],
  racing_heart: [
    { key: 'longExhale', to: '/emergency-calm?start=breathing' },
    { key: 'coldWater' },
    { key: 'sitDown' },
    { key: 'tryGrounding', to: '/moments/ground' },
    { key: 'talkToThera', to: '/thera?from=moment_racing_heart' },
  ],
  restless: [
    { key: 'briskWalk' },
    { key: 'wallPush' },
    { key: 'doNextStep' },
    { key: 'tryGrounding', to: '/moments/ground' },
    { key: 'talkToThera', to: '/thera?from=moment_restless' },
  ],
  self_doubt: [
    { key: 'thoughtChallenge', to: '/tools?tool=thought-challenge' },
    { key: 'askSomeone' },
    { key: 'writeWins', to: '/journal/new' },
    { key: 'talkToThera', to: '/thera?from=moment_self_doubt' },
  ],
  sensory_overload: [
    { key: 'stayQuiet' },
    { key: 'headphones' },
    { key: 'dimLights' },
    { key: 'tryGrounding', to: '/moments/ground' },
    { key: 'talkToThera', to: '/thera?from=moment_sensory_overload' },
  ],
};

const DEFAULT_POOL: NextAction[] = ACTION_POOLS.spiralling;

/** True when a suggested action's destination is the page already on screen. */
function isSelfLink(to: string, currentPathname: string): boolean {
  return to.split('?')[0] === currentPathname;
}

/**
 * Optional reflection footer after a moment's primary tool.
 * "Better" ends the loop. "Same"/"worse" keep offering a fresh next action —
 * never one already shown this session — until the user reports "better".
 */
export function MomentReflection({
  momentId,
  theraRef,
  textColor = 'rgba(42,38,32,0.7)',
  pillBg = 'rgba(255,255,255,0.6)',
  pillBorder = 'hsl(var(--sage) / 0.25)',
  pillText = 'hsl(var(--forest))',
  accentColor = 'hsl(var(--sage))',
  engaged = true,
  settleFirst = false,
  onGuestEnd,
  sessionDetail,
}: MomentReflectionProps) {
  const say = useSay();
  const { read } = useReading();
  const { t } = useTranslation('moments');
  const { close } = useMomentClose();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [savingReflection, setSavingReflection] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const isGuest = !user && !authLoading;
  const [guestEnd, setGuestEnd] = useState<GuestAnswer | null>(null);
  const endForGuest = (answer: GuestAnswer) => { setGuestEnd(answer); onGuestEnd?.(answer); };
  const { logCompletion, logOutcome } = useActionCompletion();
  const [answered, setAnswered] = useState<Answer | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [reflectionError, setReflectionError] = useState(false);
  const [offeredKeys, setOfferedKeys] = useState<string[]>([]);
  const [currentAction, setCurrentAction] = useState<NextAction | null>(null);
  const [rounds, setRounds] = useState(0);
  const [triggerText] = useState('');
  const [settled, setSettled] = useState(!settleFirst);

  // This step was opened from a Right Now sequence (see rightNowSequence.ts)
  // — mark it done and, if other steps are still pending, skip straight to
  // the next one instead of asking "how are you feeling now?" here.
  const sequenceStepId = searchParams.get('from') === 'right_now' ? searchParams.get('step') : null;
  const [sequenceAdvancing, setSequenceAdvancing] = useState(!!sequenceStepId);
  const sequenceHandled = useRef(false);

  useEffect(() => {
    if (!sequenceStepId) return;
    if (!engaged) {
      // Nothing was done here, so nothing gets marked complete and the
      // sequence stays put — the step can still be finished later. Just
      // ask how they feel right here instead of jumping ahead.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- early-exit guard alongside the async branch below, not derivable from render
      setSequenceAdvancing(false);
      return;
    }
    if (sequenceHandled.current) return;
    sequenceHandled.current = true;
    void (async () => {
      await completeFocusRecommendation(sequenceStepId, user?.id);
      const nextRoute = advanceRightNowSequence(sequenceStepId);
      if (nextRoute) {
        clearMomentState(user?.id, location.pathname);
        navigate(nextRoute, { replace: true });
      } else {
        setSequenceAdvancing(false);
      }
    })();
  }, [sequenceStepId, user?.id, navigate, engaged]);

  const pool = useMemo(() => getMomentFollowUps(momentId) ?? ACTION_POOLS[momentId] ?? DEFAULT_POOL, [momentId]);
  // Moments without their own pool borrow the default one, so translate with the pool's id.
  const actionsId = ACTION_POOLS[momentId] ? momentId : 'spiralling';
  const momentLabel = t(`labels.${momentId}`, { defaultValue: momentId });
  // What goes to "To bring up": their own words when they wrote any,
  // otherwise just which moment it was and how it left them.
  const ownWords = [theraRef, triggerText].map((v) => v?.trim()).find(Boolean);
  const feltLine = answered === 'better' ? say('Better') : answered === 'worse' ? say('Worse') : answered === 'same' ? say('About the same') : '';
  const wroteLines = (sessionDetail?.wrote ?? []).filter((line) => line.value.trim());
  const sessionTopic = buildSessionTopicDetail({
    title: momentLabel,
    lines: [
      { label: say('What I did'), value: (sessionDetail?.did ?? []).join(', ') },
      ...wroteLines,
      ...(wroteLines.length === 0 && ownWords ? [{ label: say('What I wrote'), value: ownWords }] : []),
      { label: say('How I felt afterwards'), value: feltLine },
    ],
  });

  const pickNextAction = (exclude: string[]): NextAction => {
    // A concrete trigger gets a content-driven suggestion first, ahead of
    // the random static pool (Phase 3, Priority 4) -- deterministic, not
    // randomised away, since it was matched for a reason. Falls through to
    // the pool untouched when nothing matched or no trigger was given.
    const recommended = getRecommendedActions(theraRef ?? triggerText).filter((a) => !exclude.includes(a.key));
    if (recommended.length) return recommended[0];
    const remaining = pool.filter((a) => !exclude.includes(a.key));
    const candidates = remaining.length ? remaining : pool; // pool exhausted — start a fresh lap
    return candidates[0];
  };

  const log = async (answer: Answer) => {
    if (isGuest) { endForGuest(answer); return; }
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setReflectionError(false);
    if (user?.id) {
      // The unified History entry is the primary record. A failed write stays retryable.
      try {
        const result = await saveMomentCheckIn({ userId: user.id, momentType: momentId, freeText: theraRef, wrote: sessionDetail?.wrote, triggerText, helpedResponse: answer });
        if (result.error) throw result.error;
      } catch {
        setReflectionError(true);
        setSubmitting(false);
        submittingRef.current = false;
        return;
      }
      try {
        await saveToolEntry({
          userId: user.id,
          toolType: `moment_${momentId}`,
          entryData: { mood_after: answer, source: 'moment_reflection', round: rounds + 1 },
          // This moment has been worked through and rated, so it is finished —
          // it must not reappear under "Your saved work".
          ...(engaged ? { completedAt: new Date().toISOString() } : { inProgress: true }),
        });
        triggerIntelligenceUpdate();
      } catch {/* silent */}
      if (engaged) try {
        // momentId is an internal id (underscore-separated, matching this
        // file's ACTION_POOLS keys and the moments:* translation keys) —
        // it isn't always the URL slug. "cant_sleep" is the one case where
        // they diverge (the real route is /moments/cant-sleep), which made
        // this stored route 404 on "Do it again" from the Progress page.
        const route = `/moments/${momentId.replace(/_/g, '-')}`;
        const completionId = await logCompletion({
          actionTitle: momentLabel,
          actionSource: 'moment',
          sourceId: momentId,
          checkinId: null,
          focusArea: momentId,
          route,
        });
        if (completionId) {
          await logOutcome(completionId, {
            emotionalStateAfter: [answer],
            foundHelpful: answer === 'better' ? true : answer === 'worse' ? false : null,
          });
        }
      } catch {/* silent */}
    }
    setAnswered(answer);
    if (answer !== 'better') {
      const next = answer === 'worse' ? getMomentFollowUps(momentId, 'worse')?.[0] ?? pickNextAction(offeredKeys) : pickNextAction(offeredKeys);
      setOfferedKeys((prev) => [...prev, next.key]);
      setCurrentAction(next);
      setRounds((r) => r + 1);
    }
    setSubmitting(false);
    submittingRef.current = false;
  };

  // One of several things suggested together: what was done is kept, and how
  // they feel is asked once, after the last one.
  const run = useNeedsRun();
  const goOn = async () => {
    if (!run || !user || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setReflectionError(false);
    const result = await saveMomentCheckIn({ userId: user.id, momentType: momentId, freeText: theraRef, wrote: sessionDetail?.wrote, triggerText }).catch((error: unknown) => ({ error }));
    submittingRef.current = false;
    setSubmitting(false);
    if (result.error) { setReflectionError(true); return; }
    if (engaged) void logCompletion({ actionTitle: momentLabel, actionSource: 'moment', sourceId: momentId, checkinId: null, focusArea: momentId, route: `/moments/${momentId.replace(/_/g, '-')}` }).catch(() => {});
    clearMomentState(user.id, location.pathname);
    run.go();
  };

  const tryAgain = () => {
    setAnswered(null);
  };

  /**
   * Keep the win. Saves a short reflection into the same history everything
   * else lands in, then offers the person a way to read it back.
   */
  const saveAsReflection = async () => {
    if (!user?.id || savingReflection) return;
    setSavingReflection(true);
    const phrase = t(`reflection.phrases.${momentId}`, { defaultValue: momentLabel.toLowerCase() });
    const body = t('reflection.reflectionBody', { phrase });
    const { error } = await (supabase as any).from('check_ins').insert({
      user_id: user.id,
      mode: 'reflection',
      title: momentLabel,
      reflection_text: body,
      free_text: body,
      feeling_tags: [momentId],
    });
    setSavingReflection(false);
    if (error) {
      toast({ title: t('reflection.reflectionSaveFailed'), variant: 'destructive' });
      return;
    }
    const viewLabel = t('reflection.view');
    toast({
      title: t('reflection.reflectionSaved'),
      action: (
        <ToastAction altText={viewLabel} onClick={() => navigate('/history?tab=reflections')}>
          {viewLabel}
        </ToastAction>
      ),
    });
  };

  if (sequenceAdvancing) {
    return (
      <p className="mt-10 text-center text-[13px] italic" style={{ color: textColor }}>
        {t('reflection.movingOn', 'Saved. Opening your next step…')}
      </p>
    );
  }

  if (guestEnd) {
    return <GuestMomentEnd momentId={momentId} answer={guestEnd} engaged={engaged} did={sessionDetail?.did ?? []} answers={wroteLines.length ? wroteLines : ownWords ? [{ label: say('What I wrote'), value: ownWords }] : []} />;
  }

  if (run && user) {
    return (
      <div className="mx-auto mb-2 mt-10 max-w-md px-4 text-center">
        <p className="font-display text-2xl text-foreground">{say('That one is done')}</p>
        {reflectionError && <p role="alert" className="mt-3 text-sm text-destructive">{say('This could not be saved. Please try again.')}</p>}
        <button type="button" disabled={submitting} onClick={() => void goOn()} className={cn(mainButton, 'mt-6')}>{run.label}</button>
      </div>
    );
  }

  if (!settled) {
    return <SettleBreath onDone={() => setSettled(true)} textColor={textColor} accentColor={accentColor} />;
  }

  if (answered === 'better') {
    return (
      <div className="mt-10 mb-2 max-w-md mx-auto px-4 animate-in fade-in duration-500">
        <div
          className="rounded-2xl p-5 text-center"
          style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: pillText }}
        >
          <CompletionCheck size={40} className="mx-auto mb-3" style={{ color: accentColor }} />
          <p className="font-display text-lg mb-1" style={{ fontFamily: "var(--font-display)" }}>
            {t('reflection.betterTitle')}
          </p>
          <p className="text-sm opacity-80 mb-5">{t('reflection.betterBody')}</p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => close()}
              className="inline-flex items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm transition-colors"
              style={{ background: accentColor, color: 'hsl(var(--cream))' }}
            >
              <span>{t('reflection.backToDashboard')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <BringToSessionButton text={sessionTopic} source="moment" className="mt-4" />
        </div>
      </div>
    );
  }

  if ((answered === 'same' || answered === 'worse') && currentAction) {
    const title = answered === 'worse' ? t('reflection.worseTitle') : t('reflection.sameTitle');
    const actionLabel = (currentAction.rawLabel && (currentAction.isLibraryGuide ? read(currentAction.rawLabel) : say(currentAction.rawLabel))) ?? t(`actions.${actionsId}.${currentAction.key}.label`);
    const actionBody = (currentAction.rawBody && say(currentAction.rawBody)) ?? (currentAction.isLibraryGuide
      ? t('reflection.libraryGuideBody')
      : currentAction.rawLabel
        ? t('reflection.toolkitRecommendationBody')
        : t(`actions.${actionsId}.${currentAction.key}.body`));
    return (
      <div className="mt-10 mb-2 max-w-md mx-auto px-4 animate-in fade-in duration-500">
        <div
          className="rounded-2xl p-5 text-center"
          style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: pillText }}
        >
          <div className="inline-flex items-center justify-center w-9 h-9 rounded-full mb-3"
               style={{ background: accentColor, color: 'hsl(var(--cream))' }}>
            {answered === 'worse' ? <LifeBuoy className="h-4 w-4" /> : <TheralinkMark className="h-4 w-4" />}
          </div>
          <p className="font-display text-lg mb-1" style={{ fontFamily: "var(--font-display)" }}>
            {title}
          </p>
          <div className="rounded-xl p-3.5 mt-3 mb-4 text-left" style={{ background: 'rgba(0,0,0,0.04)' }}>
            <p className="text-sm font-medium mb-1">{actionLabel}</p>
            <p className="text-[13px] opacity-80">{actionBody}</p>
            {!currentAction.to && (
              <p className="text-[11px] mt-1.5 opacity-60 italic">{t('reflection.notSomethingToClick')}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            {currentAction.to && (
              isSelfLink(currentAction.to, location.pathname) ? (
                // A same-page "do it again" action (e.g. "Ask: now, or
                // might-happen?" while already on /moments/anxious) — a
                // <Link> to the exact current URL is a no-op in React
                // Router, so it silently did nothing when tapped. A full
                // reload genuinely restarts the moment from its first step.
                <button
                  type="button"
                  onClick={() => {
                    if (!currentAction.to) return;
                    clearMomentState(user?.id, location.pathname);
                    window.location.href = currentAction.to;
                  }}
                  className="inline-flex items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm transition-colors"
                  style={{ background: accentColor, color: 'hsl(var(--cream))' }}
                >
                  <span>{actionLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <Link
                  to={
                    // Journaling and Cold Reset are genuinely separate features
                    // — once they finish there, bring them back here and ask
                    // "how are you now" instead of stranding them there.
                    currentAction.to.startsWith('/journal/new') || currentAction.to.startsWith('/tools/cold-reset') || currentAction.to.startsWith('/thera')
                      ? withMomentReturn(
                        // The pool's talkToThera entry has no built-in way to
                        // carry what was written on this moment's own screen
                        // — forward it the same way each moment's explicit
                        // Talk-to-Thera link already does, so it isn't
                        // silently dropped on this path.
                        currentAction.key === 'talkToThera' && theraRef?.trim() && currentAction.to.startsWith('/thera')
                          ? `${currentAction.to}&ref=${encodeURIComponent(theraRef.trim())}`
                          : currentAction.to,
                        (() => {
                          const params = new URLSearchParams(location.search);
                          params.set('reflect', '1');
                          return `${location.pathname}?${params}`;
                        })(),
                      )
                      : currentAction.to
                  }
                  className="inline-flex items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm transition-colors"
                  style={{ background: accentColor, color: 'hsl(var(--cream))' }}
                >
                  <span>{actionLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )
            )}
            <button
              type="button"
              onClick={tryAgain}
              className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm transition-colors"
              style={currentAction.to ? { border: `1px solid ${pillBorder}`, color: pillText } : { background: accentColor, color: 'hsl(var(--cream))' }}
            >
              <span>{t('reflection.tryAgainPrompt')}</span>
            </button>
            <button
              type="button"
              onClick={() => close()}
              className="text-[12px] mt-1 underline-offset-4 hover:underline opacity-60"
              style={{ color: pillText }}
            >
              {t('reflection.justClose')}
            </button>
          </div>
          <AnotherMoment momentId={momentId} />
          <BringToSessionButton text={sessionTopic} source="moment" className="mt-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="mt-10 mb-2 text-center animate-in fade-in duration-700">
      <p
        className="text-[15px] mb-4 italic"
        style={{ fontFamily: "var(--font-display)", color: textColor }}
      >
        {t('reflection.howAreYouNow')}
      </p>
      <div className="flex items-center justify-center gap-2 mb-3">
        {(['better', 'same', 'worse'] as Answer[]).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => log(a)}
            disabled={submitting}
            className="px-5 py-2 rounded-full text-[13px] transition-all disabled:opacity-50"
            style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: pillText }}
          >
            {t(`reflection.${a}`)}
          </button>
        ))}
      </div>
      {reflectionError && <p role="alert" className="mb-3 text-sm text-destructive">{t('newMoments.saveFailed')}</p>}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => (isGuest ? endForGuest('skipped') : close())}
          className="text-[12px] underline-offset-4 hover:underline"
          style={{ color: textColor, opacity: 0.7 }}
        >
          {t('reflection.skip')}
        </button>
        <Link
          to="/get-help"
          className="inline-flex items-center gap-1 text-[12px] font-medium text-destructive underline-offset-4 hover:underline"
        >
          <Phone className="h-3 w-3" aria-hidden="true" />
          {t('reflection.notSafe', "I'm not safe")}
        </Link>
      </div>
    </div>
  );
}
