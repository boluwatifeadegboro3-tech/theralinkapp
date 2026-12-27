import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { legacyRatingColumns } from '@/lib/weeklyCheckUp';
import { SESSION_LINE } from '@/lib/checkInAcknowledgement';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { useSharesCheckIns } from '@/hooks/useSharesCheckIns';
import { clearCheckInDraft, readCheckInDraft, saveCheckInDraft } from '@/lib/checkin/checkInDraft';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSmartBack } from '@/hooks/useSmartBack';
import { setActiveCheckInPlan, clearActiveCheckInPlan } from '@/components/checkin/ResumeCheckInBanner';
import {
  setCheckInReturn,
  clearCheckInReturn,
  getCompletedCheckInSteps,
  markCheckInStepDone,
  finishCheckInPlan,
} from '@/lib/checkin/planReturn';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { buildNextStepsPlan, type NextStepsPlan } from '@/lib/checkin/nextSteps';
import { analyzePatterns } from '@/lib/patternAnalysis';
import { cleanAiText } from '@/lib/text/cleanAiText';
import { scanForCrisisLanguage } from '@/lib/riskDetection';
import { useActionCompletion } from '@/hooks/useActionCompletion';
import { useTranslation } from 'react-i18next';
import {
  CREAM, FOREST, FOREST_DEEP, INK, INK_SOFT, WHITE,
  type CheckInAnalysis,
} from './check-in-flow/constants';
import {
  analyzeCheckInText, distressSignal, getTimeBand, localTimezone, openingQuestionFor, unique,
} from './check-in-flow/logic';
import { Header } from './check-in-flow/components/shared';
import { RatingSteps, ScaleButtons, type RatingItem } from '@/components/checkin/RatingSteps';
import { Conversation, type Turn } from './check-in-flow/components/Conversation';
import { Step5 } from './check-in-flow/components/Step5';
import { ShortCheckInOffer } from './check-in-flow/components/ShortCheckInOffer';
import { BringToSessionButton } from '@/components/session/BringToSessionButton';
import { isLowMoodForTopic } from '@/lib/sessionTopics';
import { checkInFocusRows } from '@/lib/checkin/addToFocus';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

type Phase = 'chat' | 'closing' | 'scale' | 'result';
type Concern = { id: string; label: string; evidence: string; covered: boolean };

/** Used only when the conversation service is unavailable. */
const FALLBACK_QUESTIONS = [
  "What's been taking up the most space today?",
  'How has that been sitting with you?',
  "What's quietly helped, even a little?",
];

export default function CheckInFlow() {
  const say = useSay();
  const { hasTherapist } = useLinkedTherapist();
  const sharesCheckIns = useSharesCheckIns();
  usePageMeta(PAGE_META.checkIn);
  const { t, i18n } = useTranslation('dashboard');
  const { user, profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const { logCompletion, logOutcome } = useActionCompletion();
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const [searchParams] = useSearchParams();
  const resumeId = searchParams.get('resume');
  // Carried over from the quick check-in card so nothing the person already
  // chose has to be answered twice. `entry` means we update that same row.
  const entryId = searchParams.get('entry');
  const prefillMood = Number(searchParams.get('m'));
  const prefillSleep = Number(searchParams.get('s'));
  const prefillEnergy = Number(searchParams.get('e'));
  const prefillTags = (searchParams.get('tags') || '').split(',').map((x) => x.trim()).filter(Boolean);

  const [phase, setPhase] = useState<Phase>(resumeId ? 'result' : searchParams.get('wellbeing') === '1' ? 'scale' : 'chat');
  const [completedStepIds, setCompletedStepIds] = useState<string[]>(
    resumeId ? getCompletedCheckInSteps(resumeId) : [],
  );

  useEffect(() => {
    clearCheckInReturn();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- re-syncs completedStepIds when resumeId changes after mount (e.g. navigating between resume links without unmounting); the initial value is already a lazy useState initializer above
    if (resumeId) setCompletedStepIds(getCompletedCheckInSteps(resumeId));
    if (typeof refreshProfile === 'function') void refreshProfile();
  }, [resumeId, refreshProfile]);

  // --- Conversation state -------------------------------------------------
  const [turns, setTurns] = useState<Turn[]>([]);
  const [shortOfferDismissed, setShortOfferDismissed] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(true);
  const [voiceUsed, setVoiceUsed] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiTags, setAiTags] = useState<string[]>(prefillTags.slice(0, 5).map((x) => x.toLowerCase()));
  const [aiThemes, setAiThemes] = useState<string[]>([]);
  const [aiZones, setAiZones] = useState<string[]>([]);
  const [aiMoodInt, setAiMoodInt] = useState<number | null>(null);
  const [aiStressInt, setAiStressInt] = useState<number | null>(null);
  const [aiConcerns, setAiConcerns] = useState<Concern[]>([]);
  // Which of their saved focus areas this check-in is about: Thera infers it
  // from the conversation and it's saved as-is, with no separate step asking
  // the person to categorize their own check-in.
  const [carryingTag, setCarryingTag] = useState<string | null>(null);
  const [carryingSource, setCarryingSource] = useState<'inferred' | 'user'>('inferred');
  const [focusGateDismissed, setFocusGateDismissed] = useState(searchParams.get('focus') === 'updated');
  const startedRef = useRef(false);
  const [restored, setRestored] = useState(false);

  // Deterministic crisis-keyword pre-check (UI nudge only; the safety-critical
  // write happens in saveCheckIn).
  const [crisisSignal, setCrisisSignal] = useState(0);
  const seenCrisisTermsRef = useRef<Set<string>>(new Set());
  const checkFreeTextForCrisisLanguage = useCallback((text: string) => {
    const { flagged, terms } = scanForCrisisLanguage(text);
    if (!flagged) return;
    const unseen = terms.some((x) => !seenCrisisTermsRef.current.has(x));
    terms.forEach((x) => seenCrisisTermsRef.current.add(x));
    if (unseen) setCrisisSignal((n) => n + 1);
  }, []);

  // --- The one tap-only moment -------------------------------------------
  const [wellbeing, setWellbeing] = useState<number | null>(
    Number.isFinite(prefillMood) && prefillMood > 0 ? Math.max(0, Math.min(10, prefillMood)) : null,
  );
  const [sleep, setSleep] = useState<number | null>(
    Number.isFinite(prefillSleep) && prefillSleep > 0 ? Math.min(10, prefillSleep * 2) : null,
  );
  const [energy, setEnergy] = useState<number | null>(
    Number.isFinite(prefillEnergy) && prefillEnergy > 0 ? prefillEnergy : null,
  );
  const [stress, setStress] = useState<number | null>(null);
  const [functioning, setFunctioning] = useState<number | null>(null);
  const [coping, setCoping] = useState<number | null>(null);
  const [wouldHelpAnswers] = useState<string[]>([]);

  const [sameWorseCount, setSameWorseCount] = useState(0);
  const [triedStepIds, setTriedStepIds] = useState<string[]>([]);
  const [doneRealLifeIds, setDoneRealLifeIds] = useState<string[]>([]);
  const [loadingAlternatives, setLoadingAlternatives] = useState(false);
  const [existingRowId, setExistingRowId] = useState<string | null>(entryId);
  const [sleepLoggedToday, setSleepLoggedToday] = useState(false);
  // Once the sleep question is on screen it stays on screen. Deciding this
  // from `sleep === null` made the question vanish the moment it was answered.
  const [askSleep, setAskSleep] = useState(false);
  const [saving, setSaving] = useState(false);

  // Continue today's entry rather than silently creating a second row.
  useEffect(() => {
    if (resumeId || entryId || !user) return;
    let cancelled = false;
    (async () => {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const { data } = await supabase
        .from('check_ins')
        .select('id, sleep_quality_int, wellbeing_inputs, opening_answer, free_text')
        .eq('user_id', user.id)
        .eq('entry_type', 'check_in')
        .gte('created_at', start.toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (cancelled || !data?.id) return;
      // Only a quick rating is continued. An entry that already holds words is
      // finished: saving over it would erase what they wrote earlier today.
      const written = !!(data.opening_answer || data.free_text);
      if (!written) setExistingRowId(data.id);
      const ratings = data.wellbeing_inputs as { sleep?: number; emotional?: number; stress?: number; functioning?: number; coping?: number } | null;
      if (typeof ratings?.sleep === 'number') { setSleep(ratings.sleep); setSleepLoggedToday(true); }
      if (written) return;
      if (typeof ratings?.emotional === 'number') setWellbeing(ratings.emotional);
      if (typeof ratings?.stress === 'number') setStress(ratings.stress);
      if (typeof ratings?.functioning === 'number') setFunctioning(ratings.functioning);
      if (typeof ratings?.coping === 'number') setCoping(ratings.coping);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, resumeId, entryId]);

  // Decided once, when the quick questions first appear.
  useEffect(() => {
    if (phase !== 'scale') return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- decided once when the 'scale' phase first appears, then preserved via the prev-guard; not derivable fresh from props on every render
    setAskSleep((prev) => prev || (sleep === null && !sleepLoggedToday));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // --- Result state -------------------------------------------------------
  const [reflection, setReflection] = useState<string>('');
  const [reflectionLoading, setReflectionLoading] = useState(false);
  const [savedRowId, setSavedRowId] = useState<string | null>(null);
  const [resumeNotFound, setResumeNotFound] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [pickedStepCompletionIds, setPickedStepCompletionIds] = useState<Record<string, string>>({});
  const [analysis, setAnalysis] = useState<CheckInAnalysis | null>(null);
  const [nextPlan, setNextPlan] = useState<NextStepsPlan | null>(null);
  const [planPersonalizing, setPlanPersonalizing] = useState(false);
  const [addingToFocus, setAddingToFocus] = useState(false);
  const [addedToFocus, setAddedToFocus] = useState(false);

  const addPlanToFocus = async () => {
    const checkInId = savedRowId ?? resumeId;
    if (!user || !checkInId || !nextPlan || addingToFocus) return;
    setAddingToFocus(true);
    try {
      const date = new Date().toISOString().slice(0, 10);
      const { data: existing, error: readError } = await supabase.from('focus_recommendations').select('slot, note').eq('user_id', user.id).eq('focus_date', date);
      if (readError) throw readError;
      const rows = checkInFocusRows(user.id, checkInId, nextPlan, existing ?? [], [...completedStepIds, ...doneRealLifeIds], i18n.language, date);
      if (rows.length) {
        const { error } = await supabase.from('focus_recommendations').insert(rows);
        if (error) throw error;
      }
      setAddedToFocus(true);
      window.dispatchEvent(new CustomEvent('theralink:focus-plan-ready'));
      toast({ title: say("Added to Today's Focus") });
    } catch {
      toast({ title: say('Unable to add steps'), description: say('Your check-in is saved. Please try again.'), variant: 'destructive' });
    } finally { setAddingToFocus(false); }
  };

  // Once every step in the plan has been done, the "Back to your check-in
  // plan" banner has nothing left to take you back to, so retire it.
  useEffect(() => {
    const steps = nextPlan?.steps ?? [];
    if (steps.length === 0) return;
    const done = new Set([...completedStepIds, ...doneRealLifeIds]);
    if (steps.every((s) => done.has(s.id))) clearActiveCheckInPlan();
  }, [nextPlan, completedStepIds, doneRealLifeIds]);



  // --- Derived ------------------------------------------------------------
  const band = useMemo(() => getTimeBand(), []);
  const lifeContext: string[] = useMemo(() => {
    const out: string[] = [];
    const le = (profile as any)?.life_experiences;
    if (Array.isArray(le)) {
      for (const g of le) {
        if (typeof g === 'string') out.push(g);
        else if (g && typeof g === 'object') {
          if (typeof g.id === 'string') out.push(g.id);
          if (Array.isArray(g.items)) for (const it of g.items) out.push(typeof it === 'string' ? it : it?.id ?? '');
        }
      }
    }
    const goals = (profile as any)?.onboarding_goals;
    if (Array.isArray(goals)) for (const g of goals) out.push(typeof g === 'string' ? g : g?.id ?? '');
    const custom = (profile as any)?.custom_focus_areas;
    if (Array.isArray(custom)) for (const c of custom) out.push(String(c));
    return out.filter(Boolean);
  }, [profile]);

  const openingAnswer = turns[0]?.answer ?? '';
  const laterAnswers = useMemo(() => turns.slice(1).map((x) => x.answer).filter(Boolean).join(' '), [turns]);
  const transcriptText = useMemo(() => turns.map((x) => x.answer).filter(Boolean).join('\n'), [turns]);
  const allMoods = useMemo(() => unique(aiTags.filter(Boolean)), [aiTags]);
  const distressed = useMemo(() => distressSignal(allMoods, analysis), [allMoods, analysis]);
  // A check-in that says the person is okay ends with acknowledgement, not tasks.
  const feelingOkay = !distressed && ((aiMoodInt ?? (analysis as any)?.moodInt ?? 5) >= 6);
  const [wantsStepsAnyway, setWantsStepsAnyway] = useState(false);
  const wouldHelp = wouldHelpAnswers.join(', ') || null;
  const detailItems: RatingItem[] = useMemo(() => [
    { key: 'stress', question: t('checkInFlow.ratings.stress', 'How stressed or overwhelmed do you feel?'), low: t('checkInFlow.ratings.stressLow', 'Not at all'), high: t('checkInFlow.ratings.stressHigh', 'Extremely') },
    { key: 'sleep', question: t('checkInFlow.ratings.sleep', 'How was your sleep and rest?'), low: t('checkInFlow.ratings.sleepLow', 'Very poor'), high: t('checkInFlow.ratings.sleepHigh', 'Very restorative') },
    { key: 'functioning', question: t('checkInFlow.ratings.functioning', 'How manageable does everyday life feel?'), low: t('checkInFlow.ratings.functioningLow', 'Not manageable'), high: t('checkInFlow.ratings.functioningHigh', 'Very manageable') },
    { key: 'coping', question: t('checkInFlow.ratings.coping', 'How well do you feel you have coped?'), low: t('checkInFlow.ratings.copingLow', 'Very difficult'), high: t('checkInFlow.ratings.copingHigh', 'Very well') },
    { key: 'energy', question: t('checkInFlow.ratings.energy', 'Your energy right now? (optional)'), options: t('checkInFlow.vitals.energyOptions', { returnObjects: true }) as string[] },
  ], [t]);

  // --- Conversation -------------------------------------------------------
  // How many answers have been given, read inside async callbacks so a slow
  // AI reply can never overwrite a question the person has already answered.
  const turnsLenRef = useRef(0);
  useEffect(() => { turnsLenRef.current = turns.length; }, [turns.length]);

  const askThera = useCallback(async (
    history: Turn[],
    opts?: { finish?: boolean },
  ): Promise<void> => {
    const forIndex = history.length;
    setThinking(true);

    // Nobody should sit looking at "One moment…" forever. A generic question
    // goes up if the real one is taking unusually long, and the AI one
    // quietly replaces it if it still arrives in time. converse-checkin
    // routinely runs several DB queries plus an LLM call server-side, so
    // these need real headroom — too tight and the generic, non-personalized
    // fallback wins the race on nearly every turn instead of rarely.
    let showedFallback = false;
    const stillOnThisQuestion = () => turnsLenRef.current === forIndex;
    const showFallback = () => {
      if (opts?.finish) return;
      // If the person already answered and moved on to a later turn before
      // this call's own fallback timer fired (this call is just slow, not
      // stuck), writing the fallback now would silently swap the question
      // they're currently answering for a stale one from a turn already
      // behind them — and anything they then typed would get attached to
      // the wrong question/turn pairing sent back to the AI.
      if (!stillOnThisQuestion()) return;
      const q = forIndex === 0
        ? openingQuestionFor(t, lifeContext, band)
        : say(FALLBACK_QUESTIONS[forIndex - 1] ?? '');
      if (!q) return;
      showedFallback = true;
      setCurrentQuestion(q);
      setSuggestions([]);
      setThinking(false);
    };
    const timer = window.setTimeout(showFallback, forIndex === 0 ? 5000 : 6000);

    try {
      const { data, error } = await supabase.functions.invoke('converse-checkin', {
        body: { turns: history, time_band: band, finish: opts?.finish === true, language: i18n.language, timezone: localTimezone() },
      });
      const d = (data ?? {}) as any;
      if (error || d.source !== 'ai') throw new Error('unavailable');

      if (Array.isArray(d.feeling_tags) && d.feeling_tags.length) {
        setAiTags(unique(d.feeling_tags as string[]).slice(0, 8));
      }
      if (Array.isArray(d.themes) && d.themes.length) setAiThemes(d.themes);
      if (Array.isArray(d.body_zones)) setAiZones(d.body_zones);
      if (Array.isArray(d.concerns)) setAiConcerns(d.concerns);
      if (typeof d.carrying_tag === 'string' && d.carrying_tag && carryingSource !== 'user') {
        setCarryingTag(d.carrying_tag);
      }
      if (typeof d.mood_int === 'number') setAiMoodInt(d.mood_int);
      if (typeof d.stress_int === 'number') setAiStressInt(d.stress_int);

      if (d.done) {
        if (d.summary) setAiSummary(cleanAiText(String(d.summary)));
        // A fallback question already on screen is one the user is actively
        // reading/answering — advancing to closing here (as opts?.finish
        // does not require) would yank it away before they can respond.
        // Mirrors the same guard already applied to the "ask next question"
        // branch below.
        if (opts?.finish || (stillOnThisQuestion() && !showedFallback)) {
          setSuggestions([]);
          setPhase('closing');
        }
        return;
      }
      // Only swap the question in if they have not already answered the one
      // showing — otherwise this is a late reply to a question now behind us.
      if (stillOnThisQuestion() && !showedFallback) {
        setCurrentQuestion(String(d.question));
        setSuggestions(Array.isArray(d.suggestions) ? d.suggestions : []);
      }
    } catch {
      // Deterministic fallback so the check-in never dead-ends.
      if (showedFallback) return;
      // Same staleness guard as showFallback above: a late error for a turn
      // the person has already moved past must not yank them off whatever
      // they're now looking at (unless they explicitly asked to finish).
      if (!opts?.finish && !stillOnThisQuestion()) return;
      if (opts?.finish || history.length >= FALLBACK_QUESTIONS.length + 1) {
        setSuggestions([]);
        setPhase('closing');
        return;
      }
      const next = history.length === 0
        ? openingQuestionFor(t, lifeContext, band)
        : say(FALLBACK_QUESTIONS[history.length - 1] ?? '');
      if (!next) {
        setPhase('closing');
        return;
      }
      setCurrentQuestion(next);
      setSuggestions([]);
    } finally {
      window.clearTimeout(timer);
      setThinking(false);
    }
  }, [band, lifeContext, t, i18n.language]);

  // Open the conversation once.
  useEffect(() => {
    if (!user || resumeId || startedRef.current || (lifeContext.length === 0 && !focusGateDismissed)) return;
    startedRef.current = true;
    const kept = entryId ? null : readCheckInDraft(user.id);
    if (kept) {
      /* eslint-disable react-hooks/set-state-in-effect -- one-time restore from device storage once the person is known */
      setTurns(kept.turns);
      // They left while the next question was still on its way: move on
      // instead of asking what they have already answered.
      const answered = kept.turns.some((x) => x.question === kept.question);
      const next = answered ? say(FALLBACK_QUESTIONS[kept.turns.length - 1] ?? '') : kept.question;
      setCurrentQuestion(next ?? '');
      setDraft(kept.draft);
      setAiSummary(kept.aiSummary);
      setAiTags((prev) => unique([...prev, ...kept.aiTags]));
      setAiThemes(kept.aiThemes);
      setAiZones(kept.aiZones);
      turnsLenRef.current = kept.turns.length;
      setThinking(false);
      setRestored(true);
      if (kept.phase === 'closing' || !next) setPhase('closing');
      /* eslint-enable react-hooks/set-state-in-effect */
      return;
    }
    void askThera([]);
  }, [user, resumeId, entryId, askThera, lifeContext.length, focusGateDismissed]);

  // Keep what has been written until it is saved, so leaving never loses it.
  const userId = user?.id;
  useEffect(() => {
    if (!userId || resumeId || entryId || !startedRef.current || phase === 'result') return;
    if (turns.length === 0 && !draft.trim() && !restored) return;
    saveCheckInDraft(userId, {
      turns, question: currentQuestion, draft, phase: phase === 'chat' ? 'chat' : 'closing',
      aiSummary, aiTags, aiThemes, aiZones,
    });
  }, [userId, resumeId, entryId, phase, turns, currentQuestion, draft, restored, aiSummary, aiTags, aiThemes, aiZones]);

  const startOver = () => {
    if (userId) clearCheckInDraft(userId);
    setTurns([]);
    setDraft('');
    setAiSummary(null);
    setAiTags([]);
    setAiThemes([]);
    setAiZones([]);
    turnsLenRef.current = 0;
    setRestored(false);
    setPhase('chat');
    void askThera([]);
  };

  const sendAnswer = (answerOverride?: string) => {
    if (thinking) return;
    const answer = (answerOverride ?? draft).trim();
    if (!answer) return;
    checkFreeTextForCrisisLanguage(answer);
    const history = [...turns, { question: currentQuestion, answer }];
    setTurns(history);
    setDraft('');
    setSuggestions([]);
    void askThera(history);
  };

  const finishConversation = () => {
    if (thinking) return;
    const pending = draft.trim();
    const history = pending ? [...turns, { question: currentQuestion, answer: pending }] : turns;
    if (pending) {
      checkFreeTextForCrisisLanguage(pending);
      setTurns(history);
      setDraft('');
    }
    void askThera(history, { finish: true });
  };

  // --- Save ---------------------------------------------------------------
  const saveCheckIn = async () => {
    if (!user) return {
      id: null as string | null, plan: null as NextStepsPlan | null, analysis: null as CheckInAnalysis | null,
      recentHelpful: [] as string[], recentUnhelpful: [] as string[], recurringMoodWords: [] as string[],
    };
    const textForAnalysis = [transcriptText, allMoods.join(' ')].filter(Boolean).join(' ');
    const base = analyzeCheckInText(textForAnalysis);
    const currentAnalysis: CheckInAnalysis = {
      ...base,
      moodInt: aiMoodInt ?? base.moodInt,
      stressInt: aiStressInt ?? base.stressInt,
      bodyZones: unique([...base.bodyZones, ...aiZones]),
      themes: unique([...base.themes, ...aiThemes]).slice(0, 6),
    };
    setAnalysis(currentAnalysis);

    const { data: recentCompletions } = await supabase
      .from('action_completions' as any)
      .select('source_id, found_helpful')
      .eq('user_id', user.id)
      .eq('action_source', 'focus_recommendation')
      .not('found_helpful', 'is', null)
      .order('completed_at', { ascending: false })
      .limit(10);
    const completionRows = (recentCompletions ?? []) as unknown as { source_id: string | null; found_helpful: boolean | null }[];
    const recentHelpful = unique(completionRows.filter((c) => c.found_helpful && c.source_id).map((c) => c.source_id as string));
    const recentUnhelpful = unique(completionRows.filter((c) => c.found_helpful === false && c.source_id).map((c) => c.source_id as string));

    const { data: recentCheckInsForPatterns } = await supabase
      .from('check_ins')
      .select('mood_int, stress_int, feeling_tags, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);
    const recurringMoodWords = analyzePatterns(recentCheckInsForPatterns ?? []).recurringFeelings;

    const initialPlan = buildNextStepsPlan({
      moodInt: currentAnalysis.moodInt,
      stressInt: currentAnalysis.stressInt,
      bodyZones: currentAnalysis.bodyZones,
      moodWords: allMoods,
      themes: currentAnalysis.themes,
      tone: currentAnalysis.tone,
      openingText: openingAnswer,
      oneSentence: laterAnswers,
      lifeContext,
      wouldHelp,
      functioningAnswers: {},
      copingAnswers: [],
      duration: null,
      manageability: null,
      contextTags: aiThemes,
      recurringMoodWords,
      recentHelpful,
      recentUnhelpful,
      // Computed fresh from currentAnalysis rather than reading the memoized
      // `distressed` above, which is derived from the `analysis` state and
      // would still reflect the previous render here (setAnalysis above
      // hasn't committed yet).
      distressed: distressSignal(allMoods, currentAnalysis),
    }, t);

    const payload: any = {
      user_id: user.id,
      mode: 'flow_v1',
      entry_type: 'check_in',
      ...legacyRatingColumns({ emotional: wellbeing, stress, sleep }),
      wellbeing_inputs: { emotional: wellbeing, stress, sleep, functioning, coping },
      energy_level_int: energy,
      time_band: band,
      opening_question: turns[0]?.question ?? null,
      opening_answer: openingAnswer || null,
      mood_words: allMoods.length ? allMoods : null,
      feeling_tags: allMoods.length ? allMoods : null,
      body_zones: currentAnalysis.bodyZones.length ? currentAnalysis.bodyZones : null,
      one_sentence: laterAnswers || null,
      voice_used: voiceUsed,
      audio_transcript: voiceUsed ? transcriptText || null : null,
      free_text: transcriptText || null,
      reflection_text: transcriptText || null,
      reflection: aiSummary,
      carrying_tag: carryingTag,
      carrying_tag_source: carryingTag ? carryingSource : null,
      next_steps: initialPlan,
      additional_notes: {
        source: 'conversational_checkin_v3',
        analysis: currentAnalysis,
        // The conversation itself, so History can read it back as it happened.
        turns,
        themes: aiThemes,
        concerns: aiConcerns,
        stress_level: stress,
      },
    };

    const q = existingRowId
      ? supabase.from('check_ins').update(payload).eq('id', existingRowId).eq('user_id', user.id).select('id').single()
      : supabase.from('check_ins').insert(payload).select('id').single();
    const { data, error } = await q;
    if (error) {
      console.error('save check-in failed', error);
      toast({ title: t('checkInFlow.toasts.saveFailedTitle'), description: t('checkInFlow.toasts.saveFailedDesc'), variant: 'destructive' });
      return { id: null, plan: initialPlan, analysis: currentAnalysis, recentHelpful, recentUnhelpful, recurringMoodWords };
    }

    clearCheckInDraft(user.id);
    toast({ title: t('checkInFlow.toasts.savedToHistory', 'Saved to your history') });

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('theralink:check-in-saved', {
        detail: { id: data?.id, customText: transcriptText },
      }));
    }

    // Longitudinal dimension rows — each category its own timestamped row.
    if (data?.id) {
      const dims: { category: string; data: Record<string, unknown>; source?: string }[] = [];
      if (wellbeing !== null || stress !== null || energy !== null || sleep !== null) {
        dims.push({ category: 'core_wellbeing', data: { wellbeing, stress, energy, sleep } });
      }
      if (allMoods.length) dims.push({ category: 'emotional_state', data: { words: allMoods, custom: null } });
      if (aiThemes.length) dims.push({ category: 'life_context', data: { tags: aiThemes, note: null } });
      if (currentAnalysis.bodyZones.length) dims.push({ category: 'physical', data: { zones: currentAnalysis.bodyZones, note: null } });
      if (dims.length) {
        void supabase.from('check_in_dimensions').delete().eq('check_in_id', data.id)
          .then(() => supabase.from('check_in_dimensions').insert(
            dims.map((d) => ({
              check_in_id: data.id,
              user_id: user.id,
              category: d.category,
              data: d.data as any,
              source: d.source ?? 'user_direct',
            })),
          ))
          .then(({ error: dimError }: { error: unknown }) => {
            if (dimError) console.error('check_in_dimensions insert failed', dimError);
          });
      }
    }

    // Deterministic risk scan of everything written this session.
    if (data?.id) {
      const riskScan = scanForCrisisLanguage(transcriptText);
      if (riskScan.flagged) {
        void supabase.rpc('flag_checkin_risk', {
          p_check_in_id: data.id,
          p_terms: riskScan.terms,
          p_reason: null,
        }).then(({ error: flagError }) => {
          if (flagError) console.error('flag_checkin_risk failed', flagError);
        });
      }
    }

    void import('@/lib/activationAnalytics')
      .then(({ fireActivation }) => fireActivation('first_check_in', user?.id, { source: 'conversational' }))
      .catch(() => {/* non-critical: never surfaces to the person checking in */});
    if (transcriptText.trim().length >= 12) {
      void import('@/lib/memory')
        .then(({ rememberFromText }) => rememberFromText({ text: transcriptText, source_type: 'check_in', source_id: data?.id ?? undefined }))
        .catch(() => {/* non-critical: never surfaces to the person checking in */});
    }
    return { id: data?.id ?? null, plan: initialPlan, analysis: currentAnalysis, recentHelpful, recentUnhelpful, recurringMoodWords };
  };

  // Whether a theme keeps coming back, so later rounds can keep offering
  // guided tracks without refetching the history signals.
  const trackEligibleRef = useRef(false);

  const personalizePlan = async (

    rowId: string | null,
    plan: NextStepsPlan,
    currentAnalysis: CheckInAnalysis,
    history?: { recentHelpful: string[]; recentUnhelpful: string[]; recurringMoodWords: string[] },
  ) => {
    trackEligibleRef.current = (history?.recurringMoodWords?.length ?? 0) > 0;
    setPlanPersonalizing(true);

    try {
      const { data, error } = await supabase.functions.invoke('personalize-checkin-next-steps', {
        body: {
          theme: plan.theme,
          steps: plan.steps,
          feeling_state: distressed ? 'struggling' : 'okay',
          concerns: aiConcerns,
          local_hour: new Date().getHours(),
          timezone: localTimezone(),
          language: i18n.language,
          // Guided tracks are weeks of work, so only offer them when a theme
          // keeps coming back across recent check-ins.
          track_eligible: (history?.recurringMoodWords?.length ?? 0) > 0,

          signals: {
            openingText: transcriptText,
            oneSentence: laterAnswers,
            moodWords: allMoods,
            bodyZones: currentAnalysis.bodyZones,
            moodInt: currentAnalysis.moodInt,
            stressInt: currentAnalysis.stressInt,
            recentHelpful: history?.recentHelpful ?? [],
            recentUnhelpful: history?.recentUnhelpful ?? [],
            recurringMoodWords: history?.recurringMoodWords ?? [],
          },
        },
      });
      if (!error && (data as any)?.steps?.length) {
        const next: NextStepsPlan = { theme: (data as any).theme ?? plan.theme, steps: (data as any).steps };
        setNextPlan(next);
        setAddedToFocus(false);
        if (rowId) await supabase.from('check_ins').update({ next_steps: next as any }).eq('id', rowId);
      }
    } catch (e) {
      console.warn('personalize plan failed', e);
    } finally {
      setPlanPersonalizing(false);
    }
  };

  const requestSteps = async (mode: 'alternatives' | 'continue') => {
    const current = nextPlan;
    if (!current) return;
    const tried = unique([...triedStepIds, ...completedStepIds, ...current.steps.map((s) => s.id)]);
    setTriedStepIds(tried);
    if (mode === 'alternatives') setLoadingAlternatives(true); else setPlanPersonalizing(true);
    try {
      const a = analysis ?? analyzeCheckInText(transcriptText);
      const { data, error } = await supabase.functions.invoke('personalize-checkin-next-steps', {
        body: {
          theme: current.theme,
          steps: current.steps,
          exclude_ids: tried,
          feeling_state: mode === 'alternatives' ? 'struggling' : (distressed ? 'struggling' : 'okay'),
          concerns: aiConcerns,
          local_hour: new Date().getHours(),
          timezone: localTimezone(),
          track_eligible: trackEligibleRef.current,
          language: i18n.language,

          signals: {
            openingText: transcriptText,
            oneSentence: laterAnswers,
            moodWords: allMoods,
            bodyZones: unique([...a.bodyZones, ...aiZones]),
            moodInt: a.moodInt,
            stressInt: a.stressInt,
          },
        },
      });
      if (!error && (data as any)?.steps?.length) {
        const fallbackTheme = mode === 'alternatives'
          ? t('checkInFlow.result.differentThemeFallback', 'A few different things to try')
          : current.theme;
        const next: NextStepsPlan = { theme: (data as any).theme ?? fallbackTheme, steps: (data as any).steps };
        setNextPlan(next);
        setAddedToFocus(false);
        setActionFeedback(null);
        if (mode === 'continue') {
          setCompletedStepIds([]);
          setDoneRealLifeIds([]);
        }
        const rowId = savedRowId ?? resumeId;
        if (rowId) await supabase.from('check_ins').update({ next_steps: next as any }).eq('id', rowId);
      }
    } catch (e) {
      console.warn('next steps request failed', e);
    } finally {
      setLoadingAlternatives(false);
      setPlanPersonalizing(false);
    }
  };

  const recordActionFeedback = async (value: string) => {
    setActionFeedback(value);
    const sameOrWorse = value === 'No different' || value === 'Difficult';
    setSameWorseCount((prev) => (sameOrWorse ? prev + 1 : 0));
    // Deliberately do NOT auto-fetch alternatives here: doing so replaced the
    // plan and cleared `actionFeedback`, so tapping "No different" or
    // "Difficult" looked like nothing happened. The person chooses.
    const foundHelpful =
      value === 'Helpful' || value === 'A little helpful' ? true
        : value === 'No different' || value === 'Difficult' ? false
          : undefined;
    if (foundHelpful !== undefined) {
      for (const completionId of Object.values(pickedStepCompletionIds)) {
        void logOutcome(completionId, { foundHelpful });
      }
    }
    const rowId = savedRowId ?? resumeId;
    if (!rowId) return;
    const map: Record<string, string> = {
      'Helpful': 'yes',
      'A little helpful': 'somewhat',
      'No different': 'no',
      'Difficult': 'no',
      'Not sure': 'somewhat',
    };
    try {
      await supabase
        .from('check_ins')
        .update({ helped_response: (map[value] ?? 'somewhat') as 'yes' | 'somewhat' | 'no' })
        .eq('id', rowId);
    } catch {
      /* best effort */
    }
  };

  const fallbackReflection = () => {
    if (allMoods.includes('heavy') || allMoods.includes('raw')) return t('checkInFlow.fallbackReflection.heavy');
    if (allMoods.includes('lighter') || allMoods.includes('grateful')) return t('checkInFlow.fallbackReflection.lighter');
    return t('checkInFlow.fallbackReflection.small');
  };

  // Resume: hydrate the result screen from the saved row.
  useEffect(() => {
    if (!resumeId || !user) return;
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from('check_ins')
        .select('id, reflection, reflection_text, next_steps, opening_answer, one_sentence, mood_words, body_zones, additional_notes')
        .eq('id', resumeId)
        .eq('user_id', user.id)
        .maybeSingle();
      if (cancelled) return;
      if (error || !data) {
        setResumeNotFound(true);
        // Stop the "back to your check-in plan" banner from sending anyone
        // else back to this same dead id for the rest of its 6h window.
        clearActiveCheckInPlan();
        return;
      }
      setSavedRowId(data.id);
      const ns: any = (data as any).next_steps;
      if (ns?.steps?.length) setNextPlan(ns as NextStepsPlan);
      const savedTurns = (data as any).additional_notes?.turns;
      if (Array.isArray(savedTurns)) setTurns(savedTurns as Turn[]);
      if (Array.isArray((data as any).mood_words)) setAiTags((data as any).mood_words);
      const r = cleanAiText((data as any).reflection || (data as any).reflection_text || '');
      setReflection(r || fallbackReflection());
      setPhase('result');
      setActiveCheckInPlan(data.id);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId, user?.id]);

  const generateReflection = async (rowId: string | null) => {
    setReflectionLoading(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    try {
      const { data, error } = await supabase.functions.invoke('reflect-on-checkin', {
        body: {
          opening_question: turns[0]?.question ?? '',
          opening_answer: openingAnswer,
          mood_words: allMoods,
          body_zones: aiZones,
          one_sentence: laterAnswers,
          time_band: band,
          life_context: lifeContext.slice(0, 6),
          language: i18n.language,
        },
        signal: controller.signal,
      });
      if (!error && (data as any)?.reflection) {
        const r = cleanAiText((data as any).reflection);
        setReflection(r);
        if (rowId) await supabase.from('check_ins').update({ reflection: r }).eq('id', rowId);
      } else {
        setReflection(fallbackReflection());
      }
    } catch {
      setReflection(fallbackReflection());
    } finally {
      clearTimeout(timeout);
      setReflectionLoading(false);
    }
  };

  /** The conversation is over and the scale is answered: save, then show the plan. */
  const finishAndSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const { id, plan, analysis: a, recentHelpful, recentUnhelpful, recurringMoodWords } = await saveCheckIn();
      if (!id) return;
      setSavedRowId(id);
      if (plan) setNextPlan(plan);
      setPhase('result');
      setActiveCheckInPlan(id);
      // Thera's own summary is what we heard — only fall back to the
      // separate reflection service when the conversation didn't produce one.
      if (aiSummary) setReflection(aiSummary);
      else void generateReflection(id);
      if (plan && a) void personalizePlan(id, plan, a, { recentHelpful, recentUnhelpful, recurringMoodWords });
    } catch (e) {
      console.error('check-in save failed', e);
      toast({ title: t('checkInFlow.toasts.continueFailedTitle'), description: t('checkInFlow.toasts.continueFailedDesc'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  // Not a plain navigate(-1)/navigate('/dashboard'): when check-in was opened
  // from a recommended step list, goBack() returns there instead of wherever
  // browser history happens to land (same pattern as EmergencyCalm.tsx).
  const exit = () => goBack();

  const back = () => {
    if (phase === 'scale') {
      setPhase('closing');
      return;
    }
    if (phase === 'closing') {
      setPhase('chat');
      return;
    }
    if (turns.length > 0) {
      const last = turns[turns.length - 1];
      setTurns(turns.slice(0, -1));
      setCurrentQuestion(last.question);
      setDraft(last.answer);
      return;
    }
    exit();
  };

  const stepIdx = phase === 'result' ? 4 : phase === 'scale' || phase === 'closing' ? 1 : 0;

  // --- Render --------------------------------------------------------------
  return (
    <div className="min-h-screen flex flex-col" style={{ background: CREAM, color: INK }}>
      <Header stepIdx={stepIdx} path={[0, 1]} onExit={exit} onBack={back} crisisSignal={crisisSignal} />

      {/* Top-anchored, not vertically centred: centring re-positioned the
          whole screen every time the question text, suggestions or the
          finish link changed height, which read as the screen vibrating. */}
      <main className="flex-1 flex items-start justify-center px-6 pt-[8vh] pb-12">
        <div className="w-full max-w-xl">
          {/* initial={false}: the page-level RouteTransition (App.tsx) already
              fades this screen in on entry — animating this phase transition
              too on first mount double-animates the same content and, paired
              with Conversation's scroll-into-view, is what reads as the
              screen "vibrating" when you enter check-in. Phase changes after
              the first render (chat -> closing -> scale -> result) still
              animate normally. */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={phase}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
            >
              {phase === 'chat' && lifeContext.length === 0 && !focusGateDismissed && (
                <div className="space-y-6 text-center">
                  <p className="eyebrow" style={{ color: FOREST }}>{t('checkInFlow.gate.eyebrow')}</p>
                  <h1 className="italic" style={{ fontFamily: "var(--font-display)", color: FOREST_DEEP, fontSize: 25, lineHeight: 1.35 }}>
                    {t('checkInFlow.gate.heading')}
                  </h1>
                  <p className="text-[14px]" style={{ color: INK_SOFT }}>{t('checkInFlow.gate.subtitle')}</p>
                  <div className="space-y-2">
                    <button type="button" onClick={() => navigate('/profile/focus-areas?returnTo=/check-in?focus=updated')} className="w-full rounded-xl px-4 py-3 text-[14px]" style={{ background: FOREST, color: WHITE }}>{t('checkInFlow.gate.chooseFocusAreas')}</button>
                    <button type="button" onClick={() => setFocusGateDismissed(true)} className="w-full rounded-xl px-4 py-3 text-[14px]" style={{ border: `1px solid ${FOREST}`, color: FOREST }}>{t('checkInFlow.gate.writeWhatsOnMind')}</button>
                  </div>
                </div>
              )}

              {restored && (phase === 'chat' || phase === 'closing') && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13px]" style={{ color: INK_SOFT }}>
                  <p role="status">{t('checkInFlow.kept.title', 'We kept what you wrote earlier.')}</p>
                  <button type="button" onClick={startOver} className="min-h-11 font-semibold text-forest underline-offset-4 hover:underline">
                    {t('checkInFlow.kept.startOver', 'Start again')}
                  </button>
                </div>
              )}

              {phase === 'chat' && (lifeContext.length > 0 || focusGateDismissed) && distressed && turns.length >= 1 && !shortOfferDismissed && (
                // When things sound heavy, more questions aren't kind: offer to
                // stop here. What they've said is kept; next come the quick
                // ratings and one small step.
                <ShortCheckInOffer onStop={finishConversation} onKeepGoing={() => setShortOfferDismissed(true)} />
              )}

              {phase === 'chat' && (lifeContext.length > 0 || focusGateDismissed) && (
                <Conversation
                  turns={turns}
                  question={currentQuestion}
                  suggestions={suggestions}
                  thinking={thinking}
                  value={draft}
                  onChange={setDraft}
                  onVoiceFilled={(txt) => { setDraft((prev) => (prev ? prev + ' ' + txt : txt)); setVoiceUsed(true); }}
                  onSend={sendAnswer}
                  onFinish={finishConversation}
                />
              )}

              {phase === 'closing' && (
                <div className="text-center">
                  <p className="eyebrow" style={{ color: FOREST }}>{t('checkInFlow.closing.eyebrow')}</p>
                  <p
                    className="mx-auto mt-4 max-w-[520px] px-2 italic"
                    style={{ fontFamily: 'var(--font-display)', color: FOREST_DEEP, fontSize: 22, lineHeight: 1.45 }}
                  >
                    {aiSummary || t('checkInFlow.closing.defaultSummary')}
                  </p>
                  <div className="mx-auto my-7 h-px max-w-sm bg-border" />
                  <h2 className="font-display text-[24px] leading-tight text-foreground">
                    {t('checkInFlow.closing.feelingQuestion', 'Overall, how are you feeling?')}
                  </h2>
                  <div className="mt-5 text-left">
                    <ScaleButtons
                      label={t('checkInFlow.closing.feelingQuestion', 'Overall, how are you feeling?')}
                      value={wellbeing}
                      onPick={setWellbeing}
                      low={t('checkInFlow.ratings.emotionalLow', 'Very difficult')}
                      high={t('checkInFlow.ratings.emotionalHigh', 'Very well')}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void finishAndSave()}
                    disabled={wellbeing === null || saving}
                    className="mt-8 flex h-14 w-full items-center justify-center rounded-full bg-forest text-[16px] font-semibold text-forest-foreground disabled:opacity-50"
                  >
                    {t('checkInFlow.closing.seeWhatMightHelp', 'See what might help')}
                  </button>
                  {wellbeing === null && (
                    <p className="mt-3 text-[12.5px]" style={{ color: INK_SOFT }}>{t('checkInFlow.vitals.needOverall', 'Pick how you are doing to carry on.')}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => setPhase('scale')}
                    disabled={wellbeing === null}
                    className="mt-4 text-[14px] font-semibold text-forest underline-offset-4 hover:underline disabled:opacity-50"
                  >
                    {t('checkInFlow.closing.addMoreDetail', 'Add more detail (sleep, stress and more)')}
                  </button>
                  {sharesCheckIns && (
                    <p className="mt-5 text-[13px]" style={{ color: INK_SOFT }}>{say(SESSION_LINE)}</p>
                  )}
                </div>
              )}

              {phase === 'scale' && (
                <RatingSteps
                  items={detailItems}
                  values={{ stress, sleep, functioning, coping, energy }}
                  onChange={(key, v) => {
                    if (key === 'stress') setStress(v);
                    else if (key === 'sleep') setSleep(v);
                    else if (key === 'functioning') setFunctioning(v);
                    else if (key === 'coping') setCoping(v);
                    else if (key === 'energy') setEnergy(v);
                  }}
                  kicker={(i, n) => t('checkInFlow.detail.kicker', 'More detail · {{n}} of {{total}}', { n: i + 1, total: n })}
                  doneLabel={t('checkInFlow.closing.seeWhatMightHelp', 'See what might help')}
                  busy={saving}
                  onDone={() => void finishAndSave()}
                />
              )}

              {phase === 'result' && resumeNotFound && (
                <div className="space-y-6 text-center py-10">
                  <h1
                    className="italic px-2"
                    style={{ fontFamily: "var(--font-display)", color: FOREST_DEEP, fontSize: 22, lineHeight: 1.35 }}
                  >
                    {t('checkInFlow.notFound.heading')}
                  </h1>
                  <p className="text-[14px]" style={{ color: INK_SOFT }}>
                    {t('checkInFlow.notFound.body')}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      // navigate('/check-in') alone wouldn't remount this
                      // page (same pathname as the current ?resume=<id>
                      // URL, and the route is keyed only on pathname), so
                      // the stuck "not found" state has to be reset here
                      // directly rather than relying on a fresh mount.
                      setResumeNotFound(false);
                      setPhase('chat');
                      navigate('/check-in', { replace: true });
                    }}
                    className="rounded-full px-6 py-3 text-[14px] font-medium"
                    style={{ background: FOREST, color: WHITE }}
                  >
                    {t('checkInFlow.notFound.startNew')}
                  </button>
                </div>
              )}

              {phase === 'result' && !resumeNotFound && (
                <Step5
                  addingToFocus={addingToFocus}
                  addedToFocus={addedToFocus}
                  onAddToFocus={() => void addPlanToFocus()}
                  reflection={reflection}
                  loading={reflectionLoading}
                  plan={feelingOkay && !wantsStepsAnyway ? null : nextPlan}
                  personalizing={planPersonalizing}
                  showFeedback={(() => { const steps = (feelingOkay && !wantsStepsAnyway) ? [] : (nextPlan?.steps ?? []); const done = new Set([...completedStepIds, ...doneRealLifeIds]); return steps.length > 0 && steps.every((s) => done.has(s.id)); })()}
                  feedback={actionFeedback}
                  onFeedback={recordActionFeedback}
                  completedStepIds={unique([...completedStepIds, ...doneRealLifeIds])}
                  loadingAlternatives={loadingAlternatives}
                  showCrisis={sameWorseCount >= 3}
                  onGetHelp={() => navigate('/get-help')}
                  onContinueWithFocus={() => void requestSteps('continue')}
                  onGetOtherRecommendation={() => void requestSteps('alternatives')}
                  sameWorse={actionFeedback === 'No different' || actionFeedback === 'Difficult'}
                  onPickStep={(step) => {
                    const persistCompletion = () => {
                      const focusArea = nextPlan?.theme ?? 'general';
                      if (user) {
                        void supabase
                          .from('user_tool_entries')
                          .insert({
                            user_id: user.id,
                            tool_type: 'focus_action',
                            // A record that the step was done, not unfinished
                            // work, so it never shows under "Pick up where you left off".
                            completed_at: new Date().toISOString(),
                            entry_data: {
                              focus_area: focusArea,
                              step_id: step.id,
                              step_title: step.title,
                              source: 'focus_action',
                            },
                          })
                          .then(() => undefined);
                      }
                      void logCompletion({
                        actionTitle: step.title,
                        actionSource: 'focus_recommendation',
                        sourceId: step.id,
                        checkinId: savedRowId ?? resumeId ?? null,
                        focusArea,
                        route: step.route || null,
                      }).then((completionId) => {
                        if (completionId) {
                          setPickedStepCompletionIds((prev) => ({ ...prev, [step.id]: completionId }));
                        }
                      });
                    };
                    if (step.tool === 'real_life' || !step.route) {
                      setDoneRealLifeIds((prev) => (prev.includes(step.id) ? prev : [...prev, step.id]));
                      persistCompletion();
                      return;
                    }
                    const toThera = /^\/(thera|support-chat)(\?|$)/.test(step.route);
                    const actualRoute = toThera && savedRowId ? `/thera?context=checkin:${savedRowId}` : step.route;
                    if (savedRowId) {
                      setCheckInReturn(savedRowId, step.id, actualRoute);
                      markCheckInStepDone(savedRowId, step.id);
                      setCompletedStepIds((prev) => (prev.includes(step.id) ? prev : [...prev, step.id]));
                      persistCompletion();
                    }
                    // Picking a step with a route navigates away immediately, so
                    // the component may unmount before the auto-clear effect
                    // above ever observes the updated completedStepIds. Check
                    // completion (including this step) synchronously here too.
                    const planSteps = nextPlan?.steps ?? [];
                    const doneAfterThis = new Set([...completedStepIds, ...doneRealLifeIds, step.id]);
                    if (planSteps.length > 0 && planSteps.every((s) => doneAfterThis.has(s.id))) {
                      clearActiveCheckInPlan();
                    }
                    navigate(actualRoute);
                  }}
                  onTalkToThera={() => navigate(savedRowId ? `/thera?context=checkin:${savedRowId}` : '/thera')}
                   onTalkToTherapist={async () => {
                     if (!user) return;
                     const { data } = await supabase
                       .from('therapist_clients')
                       .select('id')
                       .eq('client_user_id', user.id)
                       .eq('status', 'active')
                       .order('connected_at', { ascending: true })
                       .limit(1)
                       .maybeSingle();
                      navigate(data?.id ? `/my-therapist?connection=${encodeURIComponent(data.id)}&chat=1` : '/find-support');
                   }}
                  onDone={() => {
                     finishCheckInPlan(savedRowId ?? resumeId);
                    navigate('/dashboard', { replace: true });
                  }}
                />
              )}
              {phase === 'result' && !resumeNotFound && isLowMoodForTopic(wellbeing) && (
                // A hard day is worth remembering for the next session; shown only to people connected to a therapist.
                <BringToSessionButton
                  className="mt-6"
                  prompt={t('checkInFlow.bringToSession', 'Want to remember this for your next session?')}
                  source="check_in"
                  text={say('Hard day on {{day}}, feeling {{score}}/10', { day: new Date().toLocaleDateString(dateLanguage(), { weekday: 'long' }), score: wellbeing })}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
