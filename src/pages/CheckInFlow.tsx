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
  CREAM, FOREST, FOREST_DEEP, INK, INK_SOFT, WHITE,
  HELP_OPTION_TO_NEED_SLUG, NEED_SLUG_TO_HELP_OPTION, type CheckInAnalysis,
} from './check-in-flow/constants';
import {
  analyzeCheckInText, distressSignal, getTimeBand, moodWordLabel, openingQuestionFor, unique,
} from './check-in-flow/logic';
import { Header } from './check-in-flow/components/shared';
import { StepVitals } from './check-in-flow/components/Steps';
import { Conversation, type Turn } from './check-in-flow/components/Conversation';
import { Step5 } from './check-in-flow/components/Step5';

type Phase = 'chat' | 'scale' | 'result';

/** Used only when the conversation service is unavailable. */
const FALLBACK_QUESTIONS = [
  "What's been taking up the most space today?",
  'How has that been sitting with you?',
  "What's quietly helped, even a little?",
];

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
  const prefillTags = (searchParams.get('tags') || '').split(',').map((x) => x.trim()).filter(Boolean);
  const prefillNeed = searchParams.get('need') || '';

  const [phase, setPhase] = useState<Phase>(resumeId ? 'result' : 'chat');
  const [completedStepIds, setCompletedStepIds] = useState<string[]>(
    resumeId ? getCompletedCheckInSteps(resumeId) : [],
  );

  useEffect(() => {
    clearCheckInReturn();
    if (resumeId) setCompletedStepIds(getCompletedCheckInSteps(resumeId));
  }, [resumeId]);

  // --- Conversation state -------------------------------------------------
  const [turns, setTurns] = useState<Turn[]>([]);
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
  const startedRef = useRef(false);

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
    Number.isFinite(prefillMood) && prefillMood > 0 ? Math.max(1, Math.min(5, Math.round(prefillMood / 2))) : null,
  );
  const [sleep, setSleep] = useState<number | null>(
    Number.isFinite(prefillSleep) && prefillSleep > 0 ? prefillSleep : null,
  );
  const [energy, setEnergy] = useState<number | null>(
    Number.isFinite(prefillEnergy) && prefillEnergy > 0 ? prefillEnergy : null,
  );
  const [stress, setStress] = useState<number | null>(null);
  const [wouldHelpAnswers] = useState<string[]>(
    prefillNeed && NEED_SLUG_TO_HELP_OPTION[prefillNeed] ? [NEED_SLUG_TO_HELP_OPTION[prefillNeed]] : [],
  );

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

  // Decided once, when the quick questions first appear.
  useEffect(() => {
    if (phase !== 'scale') return;
    setAskSleep((prev) => prev || (sleep === null && !sleepLoggedToday));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // --- Result state -------------------------------------------------------
  const [reflection, setReflection] = useState<string>('');
  const [reflectionLoading, setReflectionLoading] = useState(false);
  const [savedRowId, setSavedRowId] = useState<string | null>(null);
  const [patternNote, setPatternNote] = useState<string | null>(null);
  const [progressLine, setProgressLine] = useState<string | null>(null);
  const { isDueForAssessment, loading: assessmentsLoading } = useClinicalAssessments();
  const who5Due = !assessmentsLoading && isDueForAssessment('who5', 2);
  const [resumeNotFound, setResumeNotFound] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [pickedStepCompletionIds, setPickedStepCompletionIds] = useState<Record<string, string>>({});
  const [analysis, setAnalysis] = useState<CheckInAnalysis | null>(null);
  const [nextPlan, setNextPlan] = useState<NextStepsPlan | null>(null);
  const [planPersonalizing, setPlanPersonalizing] = useState(false);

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
  const wouldHelp = wouldHelpAnswers.join(', ') || null;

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
    if (aiThemes.length) out.push({ label: nl('onYourMind'), value: aiThemes.join(', ') });
    return out;
  }, [t, wellbeing, allMoods, stress, energy, sleep, aiThemes]);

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

    // Nobody should sit looking at "One moment…". A sensible question goes up
    // straight away (instantly for the opener, after a short wait later on),
    // and the AI one quietly replaces it if it still arrives in time.
    let showedFallback = false;
    const showFallback = () => {
      if (opts?.finish) return;
      const q = forIndex === 0
        ? openingQuestionFor(t, lifeContext, band)
        : FALLBACK_QUESTIONS[forIndex - 1];
      if (!q) return;
      showedFallback = true;
      setCurrentQuestion(q);
      setSuggestions([]);
      setThinking(false);
    };
    const timer = window.setTimeout(showFallback, forIndex === 0 ? 0 : 2200);
    const stillOnThisQuestion = () => turnsLenRef.current === forIndex;

    try {
      const { data, error } = await supabase.functions.invoke('converse-checkin', {
        body: { turns: history, time_band: band, finish: opts?.finish === true },
      });
      const d = (data ?? {}) as any;
      if (error || d.source !== 'ai') throw new Error('unavailable');

      if (Array.isArray(d.feeling_tags) && d.feeling_tags.length) {
        setAiTags((prev) => unique([...prev, ...d.feeling_tags]).slice(0, 8));
      }
      if (Array.isArray(d.themes) && d.themes.length) setAiThemes(d.themes);
      if (Array.isArray(d.body_zones) && d.body_zones.length) setAiZones(d.body_zones);
      if (typeof d.mood_int === 'number') setAiMoodInt(d.mood_int);
      if (typeof d.stress_int === 'number') setAiStressInt(d.stress_int);

      if (d.done) {
        if (d.summary) setAiSummary(cleanAiText(String(d.summary)));
        if (opts?.finish || stillOnThisQuestion()) {
          setSuggestions([]);
          setPhase('scale');
        }
        return;
      }
      // Only swap the question in if they have not already answered the one
      // showing — otherwise this is a late reply to a question now behind us.
      if (stillOnThisQuestion()) {
        setCurrentQuestion(String(d.question));
        setSuggestions(Array.isArray(d.suggestions) ? d.suggestions : []);
      }
    } catch {
      // Deterministic fallback so the check-in never dead-ends.
      if (showedFallback) return;
      if (opts?.finish || history.length >= FALLBACK_QUESTIONS.length + 1) {
        setSuggestions([]);
        setPhase('scale');
        return;
      }
      const next = history.length === 0
        ? openingQuestionFor(t, lifeContext, band)
        : FALLBACK_QUESTIONS[history.length - 1];
      if (!next) {
        setPhase('scale');
        return;
      }
      setCurrentQuestion(next);
      setSuggestions([]);
    } finally {
      window.clearTimeout(timer);
      setThinking(false);
    }
  }, [band, lifeContext, t]);

  // Open the conversation once.
  useEffect(() => {
    if (!user || resumeId || startedRef.current) return;
    startedRef.current = true;
    void askThera([]);
  }, [user, resumeId, askThera]);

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

    // How today sits against recent days — cautious wording, no score.
    const previousMoods = (recentCheckInsForPatterns ?? [])
      .map((r: any) => r.mood_int)
      .filter((m: unknown): m is number => typeof m === 'number')
      .slice(0, 7);
    const todayMood = wellbeing !== null ? wellbeing * 2 : (currentAnalysis.moodInt ?? 5);
    if (previousMoods.length >= 3) {
      const avg = previousMoods.reduce((a, b) => a + b, 0) / previousMoods.length;
      if (todayMood >= avg + 1.5) setProgressLine(t('checkInFlow.progressLine.lighter', 'Lighter than most of your recent days.'));
      else if (todayMood <= avg - 1.5) setProgressLine(t('checkInFlow.progressLine.heavier', 'Heavier than most of your recent days — worth noticing.'));
      else setProgressLine(t('checkInFlow.progressLine.similar', 'About where you have been sitting lately.'));
    }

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
    });

    const payload: any = {
      user_id: user.id,
      mode: 'flow_v1',
      entry_type: 'check_in',
      mood_int: wellbeing !== null ? wellbeing * 2 : (currentAnalysis.moodInt ?? 5),
      stress_int: stress !== null ? stress * 2 : (currentAnalysis.stressInt ?? 5),
      sleep_quality_int: sleep,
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
      next_steps: initialPlan,
      needs_help_now: wouldHelpAnswers.length
        ? wouldHelpAnswers.map((h) => HELP_OPTION_TO_NEED_SLUG[h]).filter(Boolean)
        : null,
      additional_notes: {
        source: 'conversational_checkin_v3',
        analysis: currentAnalysis,
        // The conversation itself, so History can read it back as it happened.
        turns,
        themes: aiThemes,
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

    toast({ title: t('checkInFlow.toasts.savedToHistory', 'Saved to your history') });

    if (typeof window !== 'undefined') {
      localStorage.setItem('theralink:focus-plan-dirty', new Date().toISOString().slice(0, 10));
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

    void import('@/lib/activationAnalytics').then(({ fireActivation }) =>
      fireActivation('first_check_in', user?.id, { source: 'conversational' }),
    );
    if (transcriptText.trim().length >= 12) {
      import('@/lib/memory').then(({ rememberFromText }) =>
        rememberFromText({ text: transcriptText, source_type: 'check_in', source_id: data?.id ?? undefined })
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
    if (sameOrWorse) void requestSteps('alternatives');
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

  // Repeated-pattern detection — deterministic counts only.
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

  const fallbackReflection = () => {
    if (allMoods.includes('heavy') || allMoods.includes('raw')) return t('checkInFlow.fallbackReflection.heavy');
    if (allMoods.includes('lighter') || allMoods.includes('grateful')) return t('checkInFlow.fallbackReflection.lighter');
    return t('checkInFlow.fallbackReflection.small');
  };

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
        },
        signal: controller.signal,
      });
      if (!error && (data as any)?.reflection) {
        const r = cleanAiText((data as any).reflection);
        setReflection(r);
        if (rowId) await supabase.from('check_ins').update({ reflection: r, reflection_text: r }).eq('id', rowId);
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

  const exit = () => navigate('/dashboard');

  const back = () => {
    if (phase === 'scale') {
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

  const stepIdx = phase === 'result' ? 4 : phase === 'scale' ? 1 : 0;

  // --- Render --------------------------------------------------------------
  return (
    <div className="min-h-screen flex flex-col" style={{ background: CREAM, color: INK }}>
      <Header stepIdx={stepIdx} path={[0, 1]} onExit={exit} onBack={back} crisisSignal={crisisSignal} />

      <main className="flex-1 flex items-center justify-center px-6 pb-12">
        <div className="w-full max-w-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={phase}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
            >
              {phase === 'chat' && (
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

              {phase === 'scale' && (
                <StepVitals
                  wellbeing={wellbeing}
                  setWellbeing={setWellbeing}
                  energy={energy}
                  setEnergy={setEnergy}
                  sleep={sleep}
                  setSleep={setSleep}
                  stress={stress}
                  setStress={setStress}
                  askSleep={askSleep}
                  onContinue={() => void finishAndSave()}
                />
              )}

              {phase === 'result' && resumeNotFound && (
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

              {phase === 'result' && !resumeNotFound && (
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
                  progressLine={progressLine}
                  who5Due={who5Due}
                  onOfferWho5={() => navigate('/assessment/who5?from=checkin')}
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
        </div>
      </main>
    </div>
  );
}
