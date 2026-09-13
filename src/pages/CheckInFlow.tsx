import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { setActiveCheckInPlan, clearActiveCheckInPlan } from '@/components/checkin/ResumeCheckInBanner';
import {
  setCheckInReturn,
  clearCheckInReturn,
  getCompletedCheckInSteps,
  clearCompletedCheckInSteps,
  markCheckInStepDone,
} from '@/lib/checkin/planReturn';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useClinicalAssessments } from '@/hooks/useClinicalAssessments';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { buildNextStepsPlan, type NextStepsPlan } from '@/lib/checkin/nextSteps';
import { analyzePatterns } from '@/lib/patternAnalysis';
import { cleanAiText } from '@/lib/text/cleanAiText';
import { scanForCrisisLanguage } from '@/lib/riskDetection';
import { useActionCompletion } from '@/hooks/useActionCompletion';
import { useTranslation } from 'react-i18next';
import {
  CREAM, FOREST, FOREST_DEEP, INK, INK_SOFT, WHITE, COPING_OPTIONS, HELP_OPTION_TO_NEED_SLUG,
  NEED_SLUG_TO_HELP_OPTION, NONE_FEELING, type AdaptiveFollowUp, type CheckInAnalysis, type StepIdx,
} from './check-in-flow/constants';
import {
  analyzeCheckInText, distressSignal, getTimeBand, moodWordLabel, moodWordsFor, needsSentenceStep,
  openingQuestionFor, optionLabel, pickFunctioningAreas, sentenceStem, unique,
} from './check-in-flow/logic';
import { ContinueButton, Header, MultiOptionList } from './check-in-flow/components/shared';
import {
  AdaptiveFollowUpOverlay, Step1, Step2, Step3, Step4, StepContext, StepFollowUp, StepFunctioning,
  StepVitals, StepWhatHelps,
} from './check-in-flow/components/Steps';
import { Step5 } from './check-in-flow/components/Step5';

export default function CheckInFlow() {
  usePageMeta(PAGE_META.checkIn);
  const { t } = useTranslation('dashboard');
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const { logCompletion, logOutcome } = useActionCompletion();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resumeId = searchParams.get('resume');
  // Carried over from the quick check-in card so nothing the person already
  // chose has to be answered twice. `entry` means we update that same row.
  const entryId = searchParams.get('entry');
  const prefillMood = Number(searchParams.get('m'));
  const prefillSleep = Number(searchParams.get('s'));
  const prefillEnergy = Number(searchParams.get('e'));
  const prefillTags = (searchParams.get('tags') || '').split(',').map((t) => t.trim()).filter(Boolean);
  const prefillNeed = searchParams.get('need') || '';

  const [stepIdx, setStepIdx] = useState<StepIdx>(resumeId ? 4 : 0);
  const [completedStepIds, setCompletedStepIds] = useState<string[]>(
    resumeId ? getCompletedCheckInSteps(resumeId) : [],
  );

  // Arriving back on the plan means no step is in flight any more.
  useEffect(() => {
    clearCheckInReturn();
    if (resumeId) setCompletedStepIds(getCompletedCheckInSteps(resumeId));
  }, [resumeId]);

  // Step 1
  const [openingAnswer, setOpeningAnswer] = useState('');
  const [voiceUsed, setVoiceUsed] = useState(false);
  // Deterministic crisis-keyword pre-check, purely a client-side UI nudge —
  // the actual risk_flags write happens server-side in saveCheckIn(). Only
  // pops the support dialog once per newly-seen phrase, never repeatedly.
  const [crisisSignal, setCrisisSignal] = useState(0);
  const seenCrisisTermsRef = useRef<Set<string>>(new Set());
  const checkFreeTextForCrisisLanguage = useCallback((text: string) => {
    const { flagged, terms } = scanForCrisisLanguage(text);
    if (!flagged) return;
    const unseen = terms.some((t) => !seenCrisisTermsRef.current.has(t));
    terms.forEach((t) => seenCrisisTermsRef.current.add(t));
    if (unseen) setCrisisSignal((n) => n + 1);
  }, []);
  // Step 2
  const [moods, setMoods] = useState<string[]>(prefillTags.slice(0, 6).map((t) => t.toLowerCase()));
  const [moodCustom, setMoodCustom] = useState('');
  const [showCustomMood, setShowCustomMood] = useState(false);
  // Vitals (step 5) and context (step 6)
  const [wellbeing, setWellbeing] = useState<number | null>(
    Number.isFinite(prefillMood) && prefillMood > 0 ? Math.max(1, Math.min(5, Math.round(prefillMood / 2))) : null,
  );
  const [sleep, setSleep] = useState<number | null>(
    Number.isFinite(prefillSleep) && prefillSleep > 0 ? prefillSleep : null,
  );
  const [energy, setEnergy] = useState<number | null>(
    Number.isFinite(prefillEnergy) && prefillEnergy > 0 ? prefillEnergy : null,
  );
  // Every option question allows several answers plus something typed.
  const [contextAnswers, setContextAnswers] = useState<string[]>([]);
  const [contextCustom, setContextCustom] = useState('');
  const [stress, setStress] = useState<number | null>(null);
  const [duration, setDuration] = useState<string | null>(null);
  const [manageability, setManageability] = useState<string | null>(null);
  const [wouldHelpAnswers, setWouldHelpAnswers] = useState<string[]>(
    prefillNeed && NEED_SLUG_TO_HELP_OPTION[prefillNeed] ? [NEED_SLUG_TO_HELP_OPTION[prefillNeed]] : [],
  );
  const [helpCustom, setHelpCustom] = useState('');
  // Category 6 (functioning impact) — 1-5 per contextually-picked area.
  const [functioningAnswers, setFunctioningAnswers] = useState<Record<string, number>>({});
  // Category 10 (behaviour & coping) — only asked when distressed.
  const [copingAnswers, setCopingAnswers] = useState<string[]>([]);
  const [copingCustom, setCopingCustom] = useState('');
  // AI-generated adaptive follow-up (checkin-adaptive-followup edge
  // function) — rendered as an overlay on top of the normal step flow
  // rather than a fixed StepIdx, since which category triggers it (and
  // whether one triggers at all) is decided live from signals, not by the
  // frozen path. At most one per session for this initial wiring.
  const [adaptiveFollowUp, setAdaptiveFollowUp] = useState<AdaptiveFollowUp | null>(null);
  const [adaptiveFollowUpCategory, setAdaptiveFollowUpCategory] = useState<string | null>(null);
  const [adaptiveFollowUpLoading, setAdaptiveFollowUpLoading] = useState(false);
  const [adaptiveFollowUpAsked, setAdaptiveFollowUpAsked] = useState(false);
  const [pendingNextStep, setPendingNextStep] = useState<StepIdx | null>(null);
  const [adaptiveFollowUpResults, setAdaptiveFollowUpResults] = useState<
    { category: string; question_key: string; answer: string }[]
  >([]);
  const contextAnswer =
    [...contextAnswers, contextCustom.trim()].filter(Boolean).join(', ') || null;
  const wouldHelp =
    [...wouldHelpAnswers, helpCustom.trim()].filter(Boolean).join(', ') || null;
  // Consecutive "same or worse" answers. Crisis support only after three.
  const [sameWorseCount, setSameWorseCount] = useState(0);
  const [triedStepIds, setTriedStepIds] = useState<string[]>([]);
  const [doneRealLifeIds, setDoneRealLifeIds] = useState<string[]>([]);
  const [loadingAlternatives, setLoadingAlternatives] = useState(false);
  // The branching path is frozen once computed so answering a question can
  // never remove the step the person is standing on (the old "quick ones" hang).
  const [flowPath, setFlowPath] = useState<StepIdx[] | null>(null);
  const [existingRowId, setExistingRowId] = useState<string | null>(entryId);
  // Sleep is only worth asking about once a day — if today's earlier entry
  // already recorded it, the question drops out of the flow.
  const [sleepLoggedToday, setSleepLoggedToday] = useState(false);

  // No explicit resume/entry link, but a check-in already exists for today
  // (e.g. a quick check-in logged earlier, or the user simply came back to
  // /check-in without a saved draft): treat this as continuing today's entry
  // instead of silently creating a second row. Covers every way into this
  // page, not just the ones that remember to pass ?entry=<id>.
  useEffect(() => {
    if (resumeId || entryId || !user) return;
    let cancelled = false;
    (async () => {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const { data } = await supabase
        .from('check_ins')
        .select('id, sleep_quality_int')
        .eq('user_id', user.id)
        .eq('entry_type', 'check_in')
        .gte('created_at', start.toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (cancelled || !data?.id) return;
      setExistingRowId(data.id);
      if (data.sleep_quality_int != null) setSleepLoggedToday(true);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, resumeId, entryId]);

  // Step 3
  const [zones, setZones] = useState<string[]>([]);
  // Step 4
  const [oneSentence, setOneSentence] = useState('');
  // Step 5
  const [reflection, setReflection] = useState<string>('');
  const [reflectionLoading, setReflectionLoading] = useState(false);
  const [savedRowId, setSavedRowId] = useState<string | null>(null);
  const [patternNote, setPatternNote] = useState<string | null>(null);
  const { isDueForAssessment, loading: assessmentsLoading } = useClinicalAssessments();
  const who5Due = !assessmentsLoading && isDueForAssessment('who5', 2);
  // True when a ?resume=<id> link points at a check-in that no longer
  // exists or isn't ours — shows an explicit way out instead of a blank Step 5.
  const [resumeNotFound, setResumeNotFound] = useState(false);
  // "How did that feel?" after an action — feeds wellbeing data.
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  // action_completions row id per step id, so the outcome recorded below can
  // be linked back to the specific step(s) picked this session — this is
  // what lets a future check-in's recommendation know "did this help before".
  const [pickedStepCompletionIds, setPickedStepCompletionIds] = useState<Record<string, string>>({});
  const recordActionFeedback = async (value: string) => {
    setActionFeedback(value);
    const sameOrWorse = value === 'No different' || value === 'Difficult';
    setSameWorseCount((prev) => (sameOrWorse ? prev + 1 : 0));
    if (sameOrWorse) {
      // Fresh, different suggestions each time. Crisis support is only
      // surfaced after three consecutive same/worse answers (handled in Step5).
      void fetchAlternatives();
    }
    // 'Not sure' is left unrecorded rather than guessed at — a genuine "I
    // don't know" shouldn't count as a helpful or unhelpful data point for
    // future recommendations.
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
      /* feedback is best-effort; never block the flow */
    }
  };

  const [analysis, setAnalysis] = useState<CheckInAnalysis | null>(null);
  const [nextPlan, setNextPlan] = useState<NextStepsPlan | null>(null);
  const [planPersonalizing, setPlanPersonalizing] = useState(false);
  const [advancing, setAdvancing] = useState(false);

  // Derived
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

  const baseQuestion = useMemo(() => openingQuestionFor(t, lifeContext, band), [t, lifeContext, band]);
  // An AI-written opening question, shaped by focus areas and how recent
  // check-ins have been going, cached for the day so it stays stable if the
  // person comes back. The deterministic question stands in until (or if) it
  // arrives, so the check-in never waits on it.
  const [aiQuestion, setAiQuestion] = useState<string | null>(null);
  useEffect(() => {
    if (!user?.id) return;
    const dayKey = `theralink_checkin_q_${user.id}_${new Date().toDateString()}_${band}`;
    try {
      const cached = localStorage.getItem(dayKey);
      if (cached) {
        setAiQuestion(cached);
        return;
      }
    } catch { /* storage unavailable */ }
    let cancelled = false;
    (async () => {
      try {
        const { data } = await supabase.functions.invoke('generate-checkin-question', {
          body: { time_band: band },
        });
        const q = (data as any)?.question;
        if (!cancelled && typeof q === 'string' && q.trim()) {
          setAiQuestion(q);
          try { localStorage.setItem(dayKey, q); } catch { /* ignore */ }
        }
      } catch (e) {
        console.warn('adaptive check-in question unavailable', e);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.id, band]);

  const openingQuestion = aiQuestion ?? baseQuestion;
  const allMoods = useMemo(() => (moodCustom.trim() ? [...moods, moodCustom.trim()] : moods), [moods, moodCustom]);
  const step4Stem = useMemo(() => sentenceStem(t, allMoods, analysis), [t, allMoods, analysis]);

  // Adaptive path. Everyone gets: opening, feelings, vitals, what's taking up
  // space, what would help and the result. Extra steps are added when the
  // answers suggest there is more worth understanding.
  const distressed = useMemo(() => distressSignal(allMoods, analysis), [allMoods, analysis]);
  const wantsSentence = useMemo(
    () => needsSentenceStep(distressed, analysis, openingAnswer),
    [distressed, analysis, openingAnswer],
  );
  /** Everything the person has typed this session, for signal detection. */
  const writtenText = useMemo(
    () => [openingAnswer, oneSentence, moodCustom, contextCustom].filter(Boolean).join(' ').toLowerCase(),
    [openingAnswer, oneSentence, moodCustom, contextCustom],
  );
  // Tiredness signal: only then is sleep worth asking about again today.
  const tirednessSignal = useMemo(
    () =>
      (energy !== null && energy <= 2) ||
      allMoods.some((m) => ['tired', 'flat', 'drained', 'exhausted'].includes(m)) ||
      /tired|exhaust|drain|no sleep|couldn'?t sleep|insomnia|awake all/.test(writtenText),
    [energy, allMoods, writtenText],
  );
  // Body/tension step only appears when tension actually came up.
  const tensionSignal = useMemo(
    () =>
      (analysis?.bodyZones.length ?? 0) > 0 ||
      allMoods.some((m) => ['tense', 'restless', 'anxious', 'raw'].includes(m)) ||
      /tense|tension|tight|clench|knot|shoulders|jaw|headache|stomach|chest/.test(writtenText),
    [analysis, allMoods, writtenText],
  );
  const asksSleep = sleep === null && (tirednessSignal || !sleepLoggedToday);

  const buildPath = (opts: {
    distressed: boolean;
    sentence: boolean;
    stress: number | null;
    wellbeing: number | null;
    tension: boolean;
    moodsKnown: boolean;
  }): StepIdx[] => {
    const doingWell = !opts.distressed && opts.wellbeing !== null && opts.wellbeing >= 4;
    const needsFollowUp =
      !doingWell &&
      (opts.distressed || (opts.stress !== null && opts.stress >= 4) || (opts.wellbeing !== null && opts.wellbeing <= 2));

    const steps: StepIdx[] = [0];
    // Feelings are skipped when the quick card already captured them.
    if (!opts.moodsKnown) steps.push(1);
    steps.push(5, 6);
    // How this is affecting day-to-day life is only worth asking when the
    // day is not already going well.
    if (!doingWell) steps.push(9);
    if (needsFollowUp) steps.push(7);
    if (opts.tension) steps.push(2);
    if (opts.distressed) steps.push(10);
    if (opts.sentence) steps.push(3);
    steps.push(8, 4);
    return steps;
  };
  const computedPath = useMemo<StepIdx[]>(
    () =>
      buildPath({
        distressed,
        sentence: wantsSentence,
        stress,
        wellbeing,
        tension: tensionSignal,
        moodsKnown: prefillTags.length > 0 && moods.length > 0,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [distressed, wantsSentence, stress, wellbeing, tensionSignal, moods.length],
  );
  const path = flowPath ?? computedPath;
  const wordChoices = useMemo(() => moodWordsFor(analysis), [analysis]);
  // Frozen the same way flowPath is (see advance()) — computed once, right
  // before the functioning step is shown, from the moods/context known at
  // that point, so it doesn't shift under the user mid-flow.
  const [functioningAreas, setFunctioningAreas] = useState<string[]>([]);

  // Plain-language summary of what this check-in recorded, shown on the result.
  const noticedSummary = useMemo(() => {
    const out: { label: string; value: string }[] = [];
    const wellbeingWords = t('checkInFlow.wellbeingScale', { returnObjects: true }) as string[];
    const stressWords = t('checkInFlow.stressScale', { returnObjects: true }) as string[];
    const nl = (key: string) => t(`checkInFlow.noticedLabels.${key}`);
    if (wellbeing !== null) out.push({ label: nl('overall'), value: wellbeingWords[wellbeing - 1] ?? '—' });
    if (allMoods.length) out.push({ label: nl('feelings'), value: allMoods.map((m) => moodWordLabel(t, m)).join(', ') });
    if (stress !== null) out.push({ label: nl('stress'), value: stressWords[stress - 1] ?? '—' });
    if (energy !== null) out.push({ label: nl('energy'), value: energy <= 2 ? nl('energyLow') : energy === 3 ? nl('energyMedium') : nl('energyHigh') });
    if (sleep !== null) out.push({ label: nl('sleep'), value: sleep <= 2 ? nl('sleepPoor') : sleep === 3 ? nl('sleepOkay') : nl('sleepWell') });
    if (manageability) out.push({ label: nl('manageability'), value: optionLabel(t, manageability) });
    if (duration) out.push({ label: nl('goingOnFor'), value: optionLabel(t, duration) });
    // Neutral label: whatever the person wrote here is simply what they said
    // is on their mind. Calling it "what's affecting you" reads a good thing
    // ("work went well") back as a burden.
    if (contextAnswer) out.push({ label: nl('onYourMind'), value: optionLabel(t, contextAnswer) });
    if (wouldHelp) out.push({ label: nl('whatMightHelp'), value: optionLabel(t, wouldHelp) });
    return out;
  }, [t, wellbeing, allMoods, stress, energy, sleep, manageability, duration, contextAnswer, wouldHelp]);




  // Save check-in (when reaching step 5)
  const saveCheckIn = async () => {
    if (!user) return {
      id: null as string | null, plan: null as NextStepsPlan | null, analysis: null as CheckInAnalysis | null,
      recentHelpful: [] as string[], recentUnhelpful: [] as string[], recurringMoodWords: [] as string[],
    };
    const currentAnalysis = analyzeCheckInText([openingAnswer, oneSentence, allMoods.join(' '), moodCustom].filter(Boolean).join(' '));
    // Recent-history signals for the recommendation engine: what this user
    // has found helpful/unhelpful before (action_completions, matched by the
    // stable rule-engine id rather than the AI-personalized title), and
    // which feelings keep recurring across recent check-ins (reusing the
    // same pattern detection the Progress page already relies on).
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
      bodyZones: unique([...currentAnalysis.bodyZones, ...zones]),
      moodWords: allMoods,
      themes: currentAnalysis.themes,
      tone: currentAnalysis.tone,
      openingText: openingAnswer,
      oneSentence,
      lifeContext,
      wouldHelp,
      functioningAnswers,
      copingAnswers,
      duration,
      manageability,
      contextTags: contextAnswers,
      recurringMoodWords,
      recentHelpful,
      recentUnhelpful,
    });
    const payload: any = {
      user_id: user.id,
      mode: 'flow_v1',
      entry_type: 'check_in',
      // check_ins.mood_int/stress_int are NOT NULL with a 1-10 CHECK
      // constraint. analyzeCheckInText() can return null (no free text to
      // score at all), so fall back to the scale midpoint rather than ever
      // sending null and failing the whole save.
      mood_int: wellbeing !== null ? wellbeing * 2 : (currentAnalysis.moodInt ?? 5),
      stress_int: stress !== null ? stress * 2 : (currentAnalysis.stressInt ?? 5),
      sleep_quality_int: sleep,
      energy_level_int: energy,
      time_band: band,
      opening_question: openingQuestion,
      opening_answer: openingAnswer || null,
      mood_words: allMoods.length ? allMoods : null,
      feeling_tags: allMoods.length ? allMoods : null,
      mood_word_custom: moodCustom.trim() || null,
      body_zones: zones.length ? zones : null,
      one_sentence: oneSentence || null,
      voice_used: voiceUsed,
      audio_transcript: voiceUsed ? [openingAnswer, oneSentence].filter(Boolean).join('\n') || null : null,
      free_text: openingAnswer || null,
      reflection_text: openingAnswer || oneSentence || null,
      next_steps: initialPlan,
      needs_help_now: wouldHelpAnswers.length
        ? wouldHelpAnswers.map((h) => HELP_OPTION_TO_NEED_SLUG[h]).filter(Boolean)
        : null,
      additional_notes: {
        source: 'conversational_checkin_v2',
        analysis: currentAnalysis,
        context_answer: contextAnswer,
        stress_level: stress,
        duration,
        manageability,
        would_help: wouldHelp,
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
    if (typeof window !== 'undefined') {
      localStorage.setItem('theralink:focus-plan-dirty', new Date().toISOString().slice(0, 10));
      window.dispatchEvent(new CustomEvent('theralink:check-in-saved', {
        detail: { id: data?.id, customText: [openingAnswer, oneSentence].filter(Boolean).join(' ') },
      }));
    }
    // Longitudinal dimension rows — this is what "stored as dimensions, not
    // one score" actually means: each category gets its own timestamped
    // row, read back as a time series per (user_id, category), never
    // collapsed into a single number.
    if (data?.id) {
      const dims: { category: string; data: Record<string, unknown>; source?: string }[] = [];
      if (wellbeing !== null || stress !== null || energy !== null || sleep !== null) {
        dims.push({
          category: 'core_wellbeing',
          data: { wellbeing, stress, energy, sleep },
        });
      }
      if (allMoods.length) {
        dims.push({ category: 'emotional_state', data: { words: allMoods, custom: moodCustom.trim() || null } });
      }
      if (contextAnswers.length || contextCustom.trim()) {
        dims.push({
          category: 'life_context',
          data: { tags: contextAnswers, note: contextCustom.trim() || null },
        });
      }
      if (Object.keys(functioningAnswers).length) {
        dims.push({ category: 'functioning', data: { ...functioningAnswers, note: null } });
      }
      if (zones.length) {
        dims.push({ category: 'physical', data: { zones, note: null } });
      }
      if (copingAnswers.length || copingCustom.trim()) {
        dims.push({
          category: 'coping_behaviour',
          data: { actions: copingAnswers, note: copingCustom.trim() || null },
        });
      }
      for (const r of adaptiveFollowUpResults) {
        dims.push({
          category: r.category,
          data: { question_key: r.question_key, answer: r.answer },
          source: 'adaptive_followup',
        });
      }
      if (dims.length) {
        // Updating an existing row (e.g. quick check-in -> "more detail" ->
        // full flow saves the same row twice) would otherwise duplicate
        // each category's dimension row — clear this check-in's own rows
        // first so re-saving stays idempotent.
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
    // Deterministic-only risk scan of every free-text field on this row.
    // This is the actual safety-critical write: it reaches the existing
    // risk_flags -> therapist-notification pipeline. Never gated on or
    // replaced by an AI judgment call.
    if (data?.id) {
      const riskScan = scanForCrisisLanguage(
        [openingAnswer, moodCustom, oneSentence, contextCustom, helpCustom].filter(Boolean).join('\n'),
      );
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
    // Activation funnel: first check-in ever.
    void import('@/lib/activationAnalytics').then(({ fireActivation }) =>
      fireActivation('first_check_in', user?.id, { source: 'conversational' }),
    );
    const memText = [openingAnswer, oneSentence, allMoods.join(', ')].filter(Boolean).join('\n');
    if (memText.trim().length >= 12) {
      import('@/lib/memory').then(({ rememberFromText }) =>
        rememberFromText({ text: memText, source_type: 'check_in', source_id: data?.id ?? undefined })
      );
    }
    return { id: data?.id ?? null, plan: initialPlan, analysis: currentAnalysis, recentHelpful, recentUnhelpful, recurringMoodWords };
  };

  const personalizePlan = async (
    rowId: string | null,
    plan: NextStepsPlan,
    currentAnalysis: CheckInAnalysis,
    history?: { recentHelpful: string[]; recentUnhelpful: string[]; recurringMoodWords: string[] },
  ) => {
    setPlanPersonalizing(true);
    try {
      const { data, error } = await supabase.functions.invoke('personalize-checkin-next-steps', {
        body: {
          theme: plan.theme,
          steps: plan.steps,
          feeling_state: distressed ? 'struggling' : 'okay',
          signals: {
            openingText: [openingAnswer, contextAnswer, wouldHelp].filter(Boolean).join('. '),
            oneSentence,
            moodWords: allMoods,
            bodyZones: unique([...currentAnalysis.bodyZones, ...zones]),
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
        if (rowId) {
          await supabase.from('check_ins').update({ next_steps: next as any }).eq('id', rowId);
        }
      }
    } catch (e) {
      console.warn('personalize plan failed', e);
    } finally {
      setPlanPersonalizing(false);
    }
  };

  // "Same or worse" — ask for a fresh, different set of things to try,
  // excluding everything already attempted.
  const fetchAlternatives = async () => {
    const current = nextPlan;
    if (!current) return;
    const tried = unique([...triedStepIds, ...completedStepIds, ...current.steps.map((s) => s.id)]);
    setTriedStepIds(tried);
    setLoadingAlternatives(true);
    try {
      const a = analysis ?? analyzeCheckInText([openingAnswer, oneSentence, allMoods.join(' ')].filter(Boolean).join(' '));
      const { data, error } = await supabase.functions.invoke('personalize-checkin-next-steps', {
        body: {
          theme: current.theme,
          steps: current.steps,
          exclude_ids: tried,
          feeling_state: 'struggling',
          signals: {
            openingText: [openingAnswer, contextAnswer, wouldHelp].filter(Boolean).join('. '),
            oneSentence,
            moodWords: allMoods,
            bodyZones: unique([...a.bodyZones, ...zones]),
            moodInt: a.moodInt,
            stressInt: a.stressInt,
          },
        },
      });
      if (!error && (data as any)?.steps?.length) {
        const next: NextStepsPlan = { theme: (data as any).theme ?? 'A few different things to try', steps: (data as any).steps };
        setNextPlan(next);
        setActionFeedback(null);
        const rowId = savedRowId ?? resumeId;
        if (rowId) {
          await supabase.from('check_ins').update({ next_steps: next as any }).eq('id', rowId);
        }
      }
    } catch (e) {
      console.warn('alternatives failed', e);
    } finally {
      setLoadingAlternatives(false);
    }
  };

  // "Continue with my focus" — generate fresh actions for the same focus
  // area, keeping the theme the person chose or wrote about.
  const continueWithFocus = async () => {
    const current = nextPlan;
    if (!current) return;
    const tried = unique([...triedStepIds, ...completedStepIds, ...current.steps.map((s) => s.id)]);
    setTriedStepIds(tried);
    setPlanPersonalizing(true);
    try {
      const a = analysis ?? analyzeCheckInText([openingAnswer, oneSentence, allMoods.join(' ')].filter(Boolean).join(' '));
      const { data, error } = await supabase.functions.invoke('personalize-checkin-next-steps', {
        body: {
          theme: current.theme,
          steps: current.steps,
          exclude_ids: tried,
          feeling_state: distressed ? 'struggling' : 'okay',
          signals: {
            openingText: [openingAnswer, contextAnswer, wouldHelp].filter(Boolean).join('. '),
            oneSentence,
            moodWords: allMoods,
            bodyZones: unique([...a.bodyZones, ...zones]),
            moodInt: a.moodInt,
            stressInt: a.stressInt,
          },
        },
      });
      if (!error && (data as any)?.steps?.length) {
        const next: NextStepsPlan = { theme: (data as any).theme ?? current.theme, steps: (data as any).steps };
        setNextPlan(next);
        setActionFeedback(null);
        setCompletedStepIds([]);
        setDoneRealLifeIds([]);
        const rowId = savedRowId ?? resumeId;
        if (rowId) {
          await supabase.from('check_ins').update({ next_steps: next as any }).eq('id', rowId);
        }
      }
    } catch (e) {
      console.warn('continue with focus failed', e);
    } finally {
      setPlanPersonalizing(false);
    }
  };


  // Resume: if landing on /check-in?resume=<id>, hydrate Step 5 from the saved row.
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
        return;
      }
      setSavedRowId(data.id);
      const ns: any = (data as any).next_steps;
      if (ns?.steps?.length) setNextPlan(ns as NextStepsPlan);
      const r = cleanAiText((data as any).reflection || (data as any).reflection_text || '');
      if (r) setReflection(r);

      else setReflection(fallbackReflection());
      setStepIdx(4);
      setActiveCheckInPlan(data.id);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId, user?.id]);




  // Repeated-pattern detection (adaptive engine, section 3.2): deterministic
  // only — counts recent core_wellbeing dimension rows, never an LLM call.
  // The AI's job is phrasing one follow-up question well; deciding whether
  // a pattern exists at all stays a plain count against a threshold.
  useEffect(() => {
    if (!savedRowId || !user) return;
    (async () => {
      const { data } = await supabase
        .from('check_in_dimensions')
        .select('data, created_at')
        .eq('user_id', user.id)
        .eq('category', 'core_wellbeing')
        .order('created_at', { ascending: false })
        .limit(5);
      const rows = (data ?? []) as { data: { energy?: number | null; sleep?: number | null } }[];
      if (rows.length >= 3) {
        const lowBoth = rows.filter((r) => (r.data?.energy ?? 99) <= 2 && (r.data?.sleep ?? 99) <= 2).length;
        if (lowBoth >= 3) {
          setPatternNote(t('checkInFlow.patternNote'));
          return;
        }
      }
      // Recurring mood words across recent check-ins — reuses the same
      // deterministic detection the Progress page already relies on
      // (analyzePatterns.recurringFeelings, count >= 3), surfaced here too
      // so the person sees it right when it is relevant, not only later.
      const { data: recentCheckIns } = await supabase
        .from('check_ins')
        .select('mood_int, stress_int, feeling_tags, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);
      const recurring = analyzePatterns(recentCheckIns ?? []).recurringFeelings;
      if (recurring.length > 0) {
        const words = recurring.slice(0, 2).map((w) => moodWordLabel(t, w)).join(', ');
        setPatternNote(t('checkInFlow.recurringMoodNote', { words }));
      }
    })();
  }, [savedRowId, user, t]);

  const generateReflection = async (rowId: string | null) => {
    setReflectionLoading(true);
    // The reflection screen waits on this call before feeling "done" — never
    // let it hang forever if the edge function or network stalls.
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    try {
      const { data, error } = await supabase.functions.invoke('reflect-on-checkin', {
        body: {
          opening_question: openingQuestion,
          opening_answer: openingAnswer,
          mood_words: allMoods,
          body_zones: zones,
          one_sentence: oneSentence,
          time_band: band,
          life_context: lifeContext.slice(0, 6),
        },
        signal: controller.signal,
      });
      if (!error && (data as any)?.reflection) {
        const r = cleanAiText((data as any).reflection);
        setReflection(r);
        if (rowId) {
          await supabase.from('check_ins').update({ reflection: r, reflection_text: r }).eq('id', rowId);
        }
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

  const fallbackReflection = () => {
    if (allMoods.includes('heavy') || allMoods.includes('raw')) {
      return t('checkInFlow.fallbackReflection.heavy');
    }
    if (allMoods.includes('lighter') || allMoods.includes('grateful')) {
      return t('checkInFlow.fallbackReflection.lighter');
    }
    return t('checkInFlow.fallbackReflection.small');
  };

  const advance = async () => {
    if (stepIdx === 4 || advancing) return;
    setAdvancing(true);
    try {
      checkFreeTextForCrisisLanguage(
        [openingAnswer, moodCustom, oneSentence, contextCustom, helpCustom].filter(Boolean).join('\n'),
      );
      let nextPath = path;
      if (stepIdx === 0) {
        const nextAnalysis = analyzeCheckInText(openingAnswer);
        setAnalysis(nextAnalysis);
        if (moods.length === 0 && nextAnalysis.moodWords.length > 0) {
          setMoods(nextAnalysis.moodWords.slice(0, 6));
        }
        if (zones.length === 0 && nextAnalysis.bodyZones.length > 0) {
          setZones(nextAnalysis.bodyZones);
        }
      }
      if (stepIdx === 1 || stepIdx === 5) {
        const combined = analyzeCheckInText([openingAnswer, allMoods.join(' ')].filter(Boolean).join(' '));
        const d = distressSignal(allMoods, analysis ?? combined);
        const s = needsSentenceStep(d, analysis ?? combined, openingAnswer);
        nextPath = buildPath({
          distressed: d,
          sentence: s,
          stress,
          wellbeing,
          tension: tensionSignal || (analysis ?? combined).bodyZones.length > 0,
          // Never drop the step the person is standing on.
          moodsKnown: stepIdx !== 1 && prefillTags.length > 0 && moods.length > 0,
        });
        setFlowPath(nextPath);
      }
      if (stepIdx === 6) {
        setFunctioningAreas(pickFunctioningAreas(allMoods, [...contextAnswers, contextCustom]));
      }

      const pos = nextPath.indexOf(stepIdx);
      const next = (pos >= 0 ? nextPath[pos + 1] : 4) ?? 4;

      // Contextual follow-up trigger: leaving vitals with low energy is the
      // one rule-based signal wired up so far ("overwhelmed + low energy"
      // from the brief's own example) — this decides WHETHER to probe;
      // the edge function only decides HOW to phrase it. At most one per
      // session for now.
      if (stepIdx === 5 && !adaptiveFollowUpAsked && energy !== null && energy <= 2) {
        setAdaptiveFollowUpAsked(true);
        setAdaptiveFollowUpLoading(true);
        setPendingNextStep(next);
        try {
          const { data: sessionData } = await supabase.auth.getSession();
          if (sessionData.session) {
            const { data: fu } = await supabase.functions.invoke('checkin-adaptive-followup', {
              body: {
                category: 'energy_activation',
                signals: { moods: allMoods, contextTags: contextAnswers, openingText: openingAnswer },
                step: 0,
              },
            });
            if (fu?.followUp) {
              setAdaptiveFollowUp(fu.followUp as AdaptiveFollowUp);
              setAdaptiveFollowUpCategory('energy_activation');
              setAdaptiveFollowUpLoading(false);
              return;
            }
          }
        } catch (e) {
          console.error('checkin-adaptive-followup failed', e);
        }
        setAdaptiveFollowUpLoading(false);
        setPendingNextStep(null);
        // Fall through to the normal advance below if nothing came back.
      }

      if (next === 4) {
        const { id, plan, analysis: a, recentHelpful, recentUnhelpful, recurringMoodWords } = await saveCheckIn();
        if (!id) return;
        setSavedRowId(id);
        if (plan) setNextPlan(plan);
        setStepIdx(4);
        setActiveCheckInPlan(id);
        void generateReflection(id);
        if (plan && a) void personalizePlan(id, plan, a, { recentHelpful, recentUnhelpful, recurringMoodWords });
        return;
      }
      setStepIdx(next);
    } catch (error) {
      console.error('check-in advance failed', error);
      toast({ title: t('checkInFlow.toasts.continueFailedTitle'), description: t('checkInFlow.toasts.continueFailedDesc'), variant: 'destructive' });
    } finally {
      setAdvancing(false);
    }
  };

  // Answers (or a skip) resolve the overlay, then continue exactly where
  // the flow was headed before the follow-up interrupted it.
  const resolveAdaptiveFollowUp = (answerLabel: string | null) => {
    if (answerLabel && adaptiveFollowUp && adaptiveFollowUpCategory) {
      setAdaptiveFollowUpResults((prev) => [
        ...prev,
        { category: adaptiveFollowUpCategory, question_key: adaptiveFollowUp.question_key, answer: answerLabel },
      ]);
    }
    setAdaptiveFollowUp(null);
    setAdaptiveFollowUpCategory(null);
    const dest = pendingNextStep ?? 4;
    setPendingNextStep(null);
    if (dest === 4) void advance();
    else setStepIdx(dest);
  };

  const skip = () => {
    if (stepIdx === 1) return; // not skippable
    void advance();
  };

  const exit = async () => {
    // Save partial if user has typed anything.
    if (openingAnswer || moods.length || zones.length || oneSentence) {
      checkFreeTextForCrisisLanguage(
        [openingAnswer, moodCustom, oneSentence, contextCustom, helpCustom].filter(Boolean).join('\n'),
      );
      await saveCheckIn();
    }
    navigate('/dashboard');
  };

  const back = () => {
    if (stepIdx === 0) {
      exit();
      return;
    }
    const pos = path.indexOf(stepIdx);
    const prev = pos > 0 ? path[pos - 1] : 0;
    setStepIdx(prev);
  };


  // --- Render ------------------------------------------------------------
  return (
    <div className="min-h-screen flex flex-col" style={{ background: CREAM, color: INK }}>
      <Header stepIdx={stepIdx} path={path} onExit={exit} onBack={back} crisisSignal={crisisSignal} />

      <main className="flex-1 flex items-center justify-center px-6 pb-12">
        <div className="w-full max-w-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={stepIdx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
            >
              {stepIdx === 0 && (
                <Step1
                  question={openingQuestion}
                  value={openingAnswer}
                  onChange={setOpeningAnswer}
                  onVoiceFilled={(t) => { setOpeningAnswer((prev) => (prev ? prev + ' ' + t : t)); setVoiceUsed(true); }}
                  onContinue={() => void advance()}
                />
              )}
              {stepIdx === 1 && (
                <Step2
                  selected={moods}
                  words={wordChoices}
                  suggested={analysis?.moodWords ?? []}
                  onToggle={(w) => setMoods((prev) => {
                    if (w === NONE_FEELING) return prev.includes(w) ? [] : [NONE_FEELING];
                    const base = prev.filter((x) => x !== NONE_FEELING);
                    if (base.includes(w)) return base.filter((x) => x !== w);
                    // No cap: people can name everything they're carrying.
                    return [...base, w];
                  })}

                  showCustom={showCustomMood}
                  setShowCustom={setShowCustomMood}
                  custom={moodCustom}
                  setCustom={setMoodCustom}
                  onContinue={() => void advance()}
                />
              )}
              {stepIdx === 5 && (adaptiveFollowUpLoading || adaptiveFollowUp) ? (
                <AdaptiveFollowUpOverlay
                  loading={adaptiveFollowUpLoading}
                  followUp={adaptiveFollowUp}
                  onAnswer={resolveAdaptiveFollowUp}
                />
              ) : stepIdx === 5 && (
                <StepVitals
                  wellbeing={wellbeing}
                  setWellbeing={setWellbeing}
                  energy={energy}
                  setEnergy={setEnergy}
                  sleep={sleep}
                  setSleep={setSleep}
                  stress={stress}
                  setStress={setStress}
                  askSleep={asksSleep}
                  onContinue={() => void advance()}
                />
              )}
              {stepIdx === 6 && (
                <StepContext
                  positive={!distressed}
                  selected={contextAnswers}
                  onToggle={(v) => setContextAnswers((prev) =>
                    prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v])}
                  custom={contextCustom}
                  setCustom={setContextCustom}
                  onContinue={() => void advance()}
                />
              )}
              {stepIdx === 9 && (
                <StepFunctioning
                  areas={functioningAreas}
                  values={functioningAnswers}
                  onChange={(areaId, v) => setFunctioningAnswers((prev) => ({ ...prev, [areaId]: v }))}
                  onContinue={() => void advance()}
                />
              )}
              {stepIdx === 10 && (
                <div>
                  <h2 className="font-display text-[26px] leading-tight mb-6" style={{ color: FOREST_DEEP }}>
                    {t('checkInFlow.copingStep.heading')}
                  </h2>
                  <MultiOptionList
                    options={COPING_OPTIONS}
                    selected={copingAnswers}
                    onToggle={(v) => setCopingAnswers((prev) =>
                      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v])}
                    custom={copingCustom}
                    setCustom={setCopingCustom}
                    placeholder={t('checkInFlow.copingStep.customPlaceholder')}
                    labelFor={(opt) => optionLabel(t, opt)}
                  />
                  <ContinueButton onClick={() => void advance()} />
                </div>
              )}
              {stepIdx === 7 && (
                <StepFollowUp
                  duration={duration}
                  setDuration={setDuration}
                  manageability={manageability}
                  setManageability={setManageability}
                  onContinue={() => void advance()}
                />
              )}
              {stepIdx === 8 && (
                <StepWhatHelps
                  selected={wouldHelpAnswers}
                  onToggle={(v) => setWouldHelpAnswers((prev) =>
                    prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v])}
                  custom={helpCustom}
                  setCustom={setHelpCustom}
                  onContinue={() => void advance()}
                />
              )}

              {stepIdx === 2 && (
                <Step3
                  selected={zones}
                  onToggle={(id) => setZones((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])}
                  onContinue={() => void advance()}
                />
              )}
              {stepIdx === 3 && (
                <Step4
                  stem={step4Stem}
                  value={oneSentence}
                  onChange={setOneSentence}
                  onVoiceFilled={(t) => { setOneSentence((prev) => (prev ? prev + ' ' + t : t)); setVoiceUsed(true); }}
                  onContinue={() => void advance()}
                />
              )}
              {stepIdx === 4 && resumeNotFound && (
                <div className="space-y-6 text-center py-10">
                  <h1
                    className="italic px-2"
                    style={{ fontFamily: "'Cormorant Garamond', serif", color: FOREST_DEEP, fontSize: 22, lineHeight: 1.35 }}
                  >
                    {t('checkInFlow.notFound.heading')}
                  </h1>
                  <p className="text-[14px]" style={{ color: INK_SOFT }}>
                    {t('checkInFlow.notFound.body')}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/check-in')}
                    className="rounded-full px-6 py-3 text-[14px] font-medium"
                    style={{ background: FOREST, color: WHITE }}
                  >
                    {t('checkInFlow.notFound.startNew')}
                  </button>
                </div>
              )}
              {stepIdx === 4 && !resumeNotFound && (
                <Step5
                  reflection={reflection}
                  loading={reflectionLoading}
                  plan={nextPlan}
                  personalizing={planPersonalizing}
                  noticed={noticedSummary}
                  showFeedback={completedStepIds.length > 0 || doneRealLifeIds.length > 0}
                  feedback={actionFeedback}
                  onFeedback={recordActionFeedback}
                  onViewWellbeing={() => navigate('/progress')}
                  completedStepIds={unique([...completedStepIds, ...doneRealLifeIds])}
                  loadingAlternatives={loadingAlternatives}
                  showCrisis={sameWorseCount >= 3}
                  onGetHelp={() => navigate('/get-help')}
                  patternNote={patternNote}
                  who5Due={who5Due}
                  onOfferWho5={() => navigate('/assessment/who5?from=checkin')}
                  onContinueWithFocus={() => void continueWithFocus()}
                  onGetOtherRecommendation={() => void fetchAlternatives()}
                  sameWorse={actionFeedback === 'No different' || actionFeedback === 'Difficult'}


                  onPickStep={(step) => {
                    const persistCompletion = () => {
                      // Persist focus action completions so Progress/Themes
                      // can pick them up — not just localStorage.
                      const focusArea = nextPlan?.theme ?? 'general';
                      void supabase
                        .from('user_tool_entries')
                        .insert({
                          user_id: user.id,
                          tool_type: 'focus_action',
                          entry_data: {
                            focus_area: focusArea,
                            step_id: step.id,
                            step_title: step.title,
                            source: 'focus_action',
                          },
                        })
                        .then(() => undefined);
                      // Also record it against action_completions — the
                      // table future recommendations read to learn "what
                      // tends to help this person" (see recordActionFeedback
                      // above, which closes the loop with the outcome).
                      void logCompletion({
                        actionTitle: step.title,
                        actionSource: 'focus_recommendation',
                        sourceId: step.id,
                        focusArea,
                        route: step.route || null,
                      }).then((completionId) => {
                        if (completionId) {
                          setPickedStepCompletionIds((prev) => ({ ...prev, [step.id]: completionId }));
                        }
                      });
                    };
                    // Real-life steps happen away from the app: mark them done
                    // in place instead of navigating anywhere.
                    if (step.tool === 'real_life' || !step.route) {
                      setDoneRealLifeIds((prev) => (prev.includes(step.id) ? prev : [...prev, step.id]));
                      persistCompletion();
                      return;
                    }
                    // Mark it done the moment it's opened, so coming back
                    // always lands on the next step, never the same one.
                    if (savedRowId) {
                      setCheckInReturn(savedRowId, step.id);
                      markCheckInStepDone(savedRowId, step.id);
                      setCompletedStepIds((prev) => (prev.includes(step.id) ? prev : [...prev, step.id]));
                      persistCompletion();
                    }
                    navigate(step.route);
                  }}
                  onTalkToThera={() => navigate(savedRowId ? `/thera?context=checkin:${savedRowId}` : '/thera')}
                  onDone={() => {
                    clearCheckInReturn();
                    if (savedRowId) clearCompletedCheckInSteps(savedRowId);
                    clearActiveCheckInPlan();
                    navigate('/dashboard');
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Skip link. hidden on Step 2 (required), Step 5 (landing), and
              while the adaptive follow-up overlay is showing (it has its own
              "Skip this" control wired to resolveAdaptiveFollowUp — this
              link called advance() instead, which left stale overlay state
              behind and could get the overlay stuck on Back). */}
          {stepIdx !== 1 && stepIdx !== 4 && !(stepIdx === 5 && (adaptiveFollowUpLoading || adaptiveFollowUp)) && (
            <div className="text-center mt-10">
              <button
                onClick={skip}
                className="text-[13px] underline-offset-4 hover:underline"
                style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}
              >
                {t('checkInFlow.skipLink')}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
