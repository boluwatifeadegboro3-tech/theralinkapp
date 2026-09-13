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
import { X, Mic, Square, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useClinicalAssessments } from '@/hooks/useClinicalAssessments';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { buildNextStepsPlan, type NextStepsPlan, type NextStep } from '@/lib/checkin/nextSteps';
import { cleanAiText } from '@/lib/text/cleanAiText';
import { CrisisSupportLink } from '@/components/shared/CrisisSupportLink';
import { scanForCrisisLanguage } from '@/lib/riskDetection';
import { useTranslation, type TFunction } from 'react-i18next';


// --- Design tokens (cream/forest/sage) -----------------------------------
const CREAM = 'hsl(var(--cream))';
const CREAM_DEEP = 'hsl(var(--cream-deep))';
const FOREST = 'hsl(152 45% 38%)';
const FOREST_DEEP = 'hsl(var(--forest))';
const SAGE = 'hsl(var(--sage-soft))';
const SAGE_PALE = 'hsl(var(--sage-pale))';
const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const WHITE = 'hsl(var(--card))';

// --- Mood words ----------------------------------------------------------
const MOOD_WORDS = [
  'settled', 'heavy', 'anxious', 'flat', 'okay',
  'tired', 'lighter', 'raw', 'restless', 'grateful',
];

// Words that signal distress vs. steadiness. Used to decide whether the
// body-location and sentence-stem steps are worth asking.
//
// Split into two tiers on purpose: "tired" and "stressed" are among the
// most commonly picked everyday mood words (BASE_WORDS below puts them
// front and centre), and picking one on an otherwise fine day must not by
// itself explode a 6-step check-in into 10+ steps. Only words that read as
// acutely heightened trigger the fuller flow alone; the common, milder
// words only do so in combination (see distressSignal below) — someone
// stacking several of them together is a genuine signal worth a deeper
// check, a single common pick is not.
const ACUTE_DISTRESS_WORDS = [
  'anxious', 'overwhelmed', 'restless', 'raw', 'tense', 'numb', 'panicky',
];
const MILD_NEGATIVE_WORDS = [
  'heavy', 'low', 'angry', 'flat', 'tired', 'stressed', 'sad', 'exhausted',
];
const STEADY_WORDS = [
  'grateful', 'settled', 'okay', 'lighter', 'happy', 'content', 'calm', 'steady', 'hopeful',
];

const BASE_WORDS = ['okay', 'settled', 'tired', 'heavy', 'lighter'];
const WORD_SETS: Record<string, string[]> = {
  anxious: ['anxious', 'restless', 'tense', 'on edge', 'wired'],
  low: ['heavy', 'low', 'flat', 'numb', 'raw'],
  angry: ['angry', 'frustrated', 'irritable', 'raw'],
  tired: ['tired', 'exhausted', 'flat', 'drained'],
  positive: ['lighter', 'grateful', 'settled', 'content', 'hopeful'],
  mixed: ['mixed', 'unsure', 'restless', 'okay'],
};

/** Words offered on step 2, shaped by what the person wrote on step 1. */
function moodWordsFor(analysis: CheckInAnalysis | null): string[] {
  const toned = analysis ? (WORD_SETS[analysis.tone] ?? []) : [];
  const suggested = analysis?.moodWords ?? [];
  return unique([...suggested, ...toned, ...BASE_WORDS, ...MOOD_WORDS]).slice(0, 12);
}

/** True when the answers so far read as emotional or physical distress. */
function distressSignal(words: string[], analysis: CheckInAnalysis | null): boolean {
  const lower = words.map((w) => w.toLowerCase().trim());
  if (lower.some((w) => STEADY_WORDS.some((s) => w.includes(s)))) return false;
  if (lower.some((w) => ACUTE_DISTRESS_WORDS.some((d) => w.includes(d)))) return true;
  // A single common, mild word (e.g. "tired") isn't itself a signal — but
  // two or more stacked together is worth a gentle deeper check.
  const mildHits = lower.filter((w) => MILD_NEGATIVE_WORDS.some((d) => w.includes(d)));
  if (new Set(mildHits).size >= 2) return true;
  if (!analysis) return false;
  return analysis.tone === 'anxious';
}

// --- Display-layer translation helpers ------------------------------------
// The arrays above (MOOD_WORDS, WORD_SETS, and every option list further
// down) are the canonical values: they're what's stored in the database and
// what internal logic compares against (e.g. HELP_OPTION_TO_NEED_SLUG,
// distressSignal, coping/tag labels read back on the History detail page).
// Changing them would ripple into stored data and cross-file comparisons, so
// they stay in English. These helpers translate only what's *displayed*,
// the same pattern used for the CHIPS labels in YourPathTodayCard.tsx.
const MOOD_WORD_KEYS: Record<string, string> = {
  settled: 'settled', heavy: 'heavy', anxious: 'anxious', flat: 'flat', okay: 'okay',
  tired: 'tired', lighter: 'lighter', raw: 'raw', restless: 'restless', grateful: 'grateful',
  tense: 'tense', 'on edge': 'onEdge', wired: 'wired', low: 'low', numb: 'numb',
  angry: 'angry', frustrated: 'frustrated', irritable: 'irritable', exhausted: 'exhausted',
  drained: 'drained', content: 'content', hopeful: 'hopeful', mixed: 'mixed', unsure: 'unsure',
};
function moodWordLabel(t: TFunction, word: string): string {
  const slug = MOOD_WORD_KEYS[word];
  return slug ? t(`checkInFlow.moodWords.${slug}`) : word;
}

const OPTION_LABEL_KEYS: Record<string, string> = {
  'Something that happened': 'somethingHappened',
  "Something I'm worried about": 'somethingWorried',
  'Work or study': 'workOrStudy',
  'Relationships': 'relationships',
  'My thoughts': 'myThoughts',
  "I'm not sure": 'notSureContext',
  'Rest or sleep': 'restOrSleep',
  'People around me': 'peopleAroundMe',
  'Something I did': 'somethingIDid',
  'Movement or being outside': 'movementOutside',
  'Work went well': 'workWentWell',
  'Just today': 'justToday',
  'A few days': 'aFewDays',
  'A couple of weeks': 'coupleWeeks',
  'Longer than that': 'longerThanThat',
  'Not manageable': 'notManageable',
  'Hard to manage': 'hardToManage',
  'Manageable': 'manageable',
  'Fine right now': 'fineRightNow',
  'Something to calm me down': 'calmMeDown',
  'Help thinking it through': 'thinkThrough',
  'A small step I can do': 'smallStep',
  'To feel less alone': 'feelLessAlone',
  'Rest, nothing demanding': 'restNothing',
  "I don't know yet": 'dontKnowYet',
  'Everyday tasks': 'everydayTasks',
  'Looking after yourself': 'lookingAfterYourself',
  'Being around people': 'beingAroundPeople',
  'Things you enjoy': 'thingsYouEnjoy',
  'Pushed through it': 'pushedThrough',
  'Took a step back': 'tookStepBack',
  'Talked to someone': 'talkedToSomeone',
  'Moved my body / went outside': 'movedBody',
  'Tried to relax or rest': 'triedRelax',
  'Avoided it for now': 'avoidedForNow',
  'Used alcohol or something else to cope': 'usedSubstance',
  'Not sure yet': 'notSureYet',
  'None of these feel right': 'noneOfTheseRight',
  'Helpful': 'helpful',
  'A little helpful': 'aLittleHelpful',
  'No different': 'noDifferent',
  'Difficult': 'difficult',
  'Not sure': 'notSureFeeling',
};
function optionLabel(t: TFunction, text: string): string {
  const slug = OPTION_LABEL_KEYS[text];
  return slug ? t(`checkInFlow.optionLabels.${slug}`) : text;
}

/** The sentence stem is only worth asking when there is something to unpack. */
function needsSentenceStep(distressed: boolean, analysis: CheckInAnalysis | null, openingText: string): boolean {
  if (distressed) return true;
  if (analysis?.tone === 'mixed') return true;
  // Only when there's essentially nothing to go on yet — a normal short
  // answer ("tired, long day") shouldn't itself force another step.
  return openingText.trim().length < 12;
}


// --- Body zones ----------------------------------------------------------
// Neutral, non-causal phrasing — physical sensations are described, never
// interpreted as having a psychological cause.
const BODY_ZONES = [
  { id: 'head', label: 'Head', prompt: 'Anything to notice about your head today — tension, a headache, fog?' },
  { id: 'throat_chest', label: 'Throat / chest', prompt: 'What are you noticing in your throat or chest?' },
  { id: 'stomach', label: 'Stomach', prompt: "What's it like in your stomach right now?" },
  { id: 'shoulders', label: 'Shoulders / upper back', prompt: 'How are your shoulders and upper back feeling?' },
  { id: 'hands', label: 'Hands', prompt: 'Anything to notice in your hands — tension, restlessness, stillness?' },
  { id: 'legs', label: 'Legs / feet', prompt: 'How do your legs and feet feel right now?' },
];

type CheckInAnalysis = {
  moodWords: string[];
  bodyZones: string[];
  moodInt: number | null;
  stressInt: number | null;
  themes: string[];
  tone: 'anxious' | 'low' | 'angry' | 'tired' | 'positive' | 'mixed';
};

// Matches checkin-adaptive-followup's FollowUp output shape.
type AdaptiveFollowUp = {
  text: string;
  question_key: string;
  kind: 'scale' | 'buttons' | 'chips';
  options?: { label: string; value?: string }[];
  scale?: { min: number; max: number; low: string; high: string };
};

const unique = <T,>(items: T[]) => Array.from(new Set(items));

function clampScore(n: number) {
  return Math.max(1, Math.min(10, Math.round(n)));
}

function analyzeCheckInText(text: string): CheckInAnalysis {
  const lower = text.toLowerCase();
  const has = (terms: string[]) => terms.some((term) => lower.includes(term));
  const moodWords: string[] = [];
  const bodyZones: string[] = [];
  const themes: string[] = [];
  let moodInt = 5;
  let stressInt = 4;
  let tone: CheckInAnalysis['tone'] = 'mixed';

  if (has(['anxious', 'anxiety', 'panic', 'worried', 'worry', 'overthink', 'overthinking', 'spiral', 'nervous'])) {
    moodWords.push('anxious', 'restless');
    themes.push('worry', 'overthinking');
    bodyZones.push('throat_chest', 'stomach');
    moodInt -= 1;
    stressInt += 4;
    tone = 'anxious';
  }
  if (has(['sad', 'low', 'depressed', 'empty', 'hopeless', 'cry', 'grief', 'loss', 'heavy'])) {
    moodWords.push('heavy', 'raw');
    themes.push('heaviness');
    bodyZones.push('throat_chest');
    moodInt -= 3;
    stressInt += 1;
    tone = 'low';
  }
  if (has(['angry', 'mad', 'irritated', 'frustrated', 'rage', 'resentful'])) {
    moodWords.push('raw', 'restless');
    themes.push('frustration');
    bodyZones.push('shoulders', 'hands');
    moodInt -= 2;
    stressInt += 3;
    tone = 'angry';
  }
  if (has(['tired', 'exhausted', 'burnt out', 'burned out', 'drained', 'no energy', 'fatigue'])) {
    moodWords.push('tired', 'heavy');
    themes.push('depletion');
    bodyZones.push('shoulders', 'legs');
    moodInt -= 2;
    stressInt += 2;
    tone = 'tired';
  }
  if (has(['good', 'better', 'calm', 'relieved', 'grateful', 'proud', 'win', 'hopeful', 'lighter'])) {
    moodWords.push('lighter', 'grateful');
    themes.push('relief');
    moodInt += 3;
    stressInt -= 2;
    tone = 'positive';
  }
  if (has(['head', 'mind', 'thoughts', 'thinking'])) bodyZones.push('head');
  if (has(['chest', 'heart', 'tight', 'breath', 'breathing'])) bodyZones.push('throat_chest');
  if (has(['stomach', 'gut', 'nauseous', 'sick', 'butterflies'])) bodyZones.push('stomach');
  if (has(['shoulder', 'neck', 'upper back', 'back'])) bodyZones.push('shoulders');
  if (has(['hands', 'fingers', 'shaky'])) bodyZones.push('hands');
  if (has(['legs', 'feet', 'restless legs', 'walking'])) bodyZones.push('legs');

  const cleanedMoods = unique(moodWords).filter((m) => MOOD_WORDS.includes(m)).slice(0, 6);
  return {
    moodWords: cleanedMoods,
    bodyZones: unique(bodyZones).slice(0, 6),
    moodInt: text.trim() ? clampScore(moodInt) : null,
    stressInt: text.trim() ? clampScore(stressInt) : null,
    themes: unique(themes).slice(0, 4),
    tone,
  };
}

// --- Time band -----------------------------------------------------------
type TimeBand = 'morning' | 'afternoon' | 'evening' | 'late_night';
function getTimeBand(): TimeBand {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  if (h < 22) return 'evening';
  return 'late_night';
}

// --- Adaptive opening question ------------------------------------------
function openingQuestionFor(t: TFunction, lifeContext: string[], band: TimeBand): string {
  const ctx = lifeContext.map((s) => s.toLowerCase()).join(' ');
  const has = (kw: string[]) => kw.some((k) => ctx.includes(k));
  const q = (key: string) => t(`checkInFlow.openingQuestions.${key}`);

  if (has(['grief', 'loss', 'bereave', 'missing'])) {
    if (band === 'morning') return q('griefMorning');
    if (band === 'afternoon') return q('griefAfternoon');
    if (band === 'late_night') return q('griefLateNight');
    return q('griefDefault');
  }
  if (has(['burnout', 'exhaust', 'overwhelm', 'tired'])) {
    if (band === 'morning') return q('burnoutMorning');
    if (band === 'evening' || band === 'late_night') return q('burnoutEveningLateNight');
    return q('burnoutDefault');
  }
  if (has(['anxiet', 'panic', 'worry', 'scared', 'fear'])) {
    if (band === 'late_night') return q('anxietyLateNight');
    if (band === 'morning') return q('anxietyMorning');
    return q('anxietyDefault');
  }
  if (has(['relationship', 'family', 'partner', 'lonely', 'friend'])) {
    if (band === 'afternoon' || band === 'evening') return q('relationshipAfternoonEvening');
    return q('relationshipDefault');
  }
  if (has(['work', 'career', 'job'])) {
    if (band === 'morning') return q('workMorning');
    return q('workDefault');
  }
  // No life context
  if (band === 'morning') return q('noneMorning');
  if (band === 'late_night') return q('noneLateNight');
  if (band === 'evening') return q('noneEvening');
  return q('noneDefault');
}

function sentenceStem(t: TFunction, moods: string[], analysis?: CheckInAnalysis | null): string {
  const s = (key: string) => t(`checkInFlow.sentenceStems.${key}`);
  if (analysis?.tone === 'anxious') return s('anxiousTone');
  if (analysis?.tone === 'tired') return s('tiredTone');
  if (analysis?.tone === 'angry') return s('angryTone');
  if (analysis?.tone === 'low') return s('lowTone');
  if (moods.some((m) => ['heavy', 'raw'].includes(m))) {
    return s('heavyOrRaw');
  }
  if (moods.some((m) => ['lighter', 'grateful'].includes(m))) {
    return s('lighterOrGrateful');
  }
  if (moods.some((m) => ['anxious', 'restless'].includes(m))) {
    return s('anxiousOrRestless');
  }
  return s('default');
}

// --- Voice transcription via edge function ------------------------------
async function transcribeAudio(blob: Blob): Promise<string | null> {
  try {
    // Send as base64 in JSON for simplicity.
    const buf = await blob.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    const b64 = btoa(binary);
    const ext = blob.type.includes('webm') ? 'webm' : blob.type.includes('mp4') ? 'mp4' : blob.type.includes('mpeg') ? 'mp3' : 'wav';
    const { data, error } = await supabase.functions.invoke('transcribe-checkin-audio', {
      body: { audio_base64: b64, mime: blob.type, ext },
    });
    if (error) {
      console.error('transcribe error', error);
      return null;
    }
    return (data as any)?.text ?? null;
  } catch (e) {
    console.error('transcribe failed', e);
    return null;
  }
}

// =========================================================================
// Main page
// =========================================================================
// 0 opening · 1 feeling words · 5 vitals (wellbeing/energy/stress/sleep)
// 6 what's taking up space · 7 duration + manageability · 8 what would help
// 2 body · 3 sentence stem · 4 result ("Here's what we noticed")
type StepIdx = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

const CONTEXT_OPTIONS_HARD = [
  'Something that happened',
  "Something I'm worried about",
  'Work or study',
  'Relationships',
  'My thoughts',
  "I'm not sure",
];
const CONTEXT_OPTIONS_GOOD = [
  'Rest or sleep',
  'People around me',
  'Something I did',
  'Movement or being outside',
  'Work went well',
  "I'm not sure",
];

const DURATION_OPTIONS = ['Just today', 'A few days', 'A couple of weeks', 'Longer than that'];
const MANAGEABILITY_OPTIONS = ['Not manageable', 'Hard to manage', 'Manageable', 'Fine right now'];
const HELP_OPTIONS = [
  'Something to calm me down',
  'Help thinking it through',
  'A small step I can do',
  'To feel less alone',
  'Rest, nothing demanding',
  "I don't know yet",
];
// Maps this step's existing options to the same slugs QuickCheckInCard
// writes to needs_help_now (category 12), so "what would help" already
// doubles as "what do you need right now" — no separate step needed for
// what's already being asked here.
const HELP_OPTION_TO_NEED_SLUG: Record<string, string> = {
  'Something to calm me down': 'calm_down',
  'Help thinking it through': 'think_it_through',
  'A small step I can do': 'small_step',
  'To feel less alone': 'talk_to_someone',
  'Rest, nothing demanding': 'rest',
  "I don't know yet": 'not_sure',
};
const NEED_SLUG_TO_HELP_OPTION: Record<string, string> = Object.fromEntries(
  Object.entries(HELP_OPTION_TO_NEED_SLUG).map(([label, slug]) => [slug, label]),
);
const NONE_FEELING = 'None of these feel right';
const FEEL_NOW_OPTIONS = ['Helpful', 'A little helpful', 'No different', 'Difficult', 'Not sure'];

// Category 6 (functioning impact) — "how is this affecting your life," not
// just "how do you feel." Only 2-3 of these are ever asked in one session
// (see pickFunctioningAreas below), never all of them.
const FUNCTIONING_AREAS: { id: string; label: string }[] = [
  { id: 'work', label: 'Work or study' },
  { id: 'household', label: 'Everyday tasks' },
  { id: 'self_care', label: 'Looking after yourself' },
  { id: 'relationships', label: 'Relationships' },
  { id: 'social_activity', label: 'Being around people' },
  { id: 'hobbies', label: 'Things you enjoy' },
];

// Category 10 (behaviour & coping) — understanding what the person is
// already doing about it, not surveillance. Substance use is one plain
// option among others, handled the same non-judgmental, non-branching way
// PHQ-9's self-harm item is: shown without comment, never risk-flagged by
// mention alone.
const COPING_OPTIONS = [
  'Pushed through it',
  'Took a step back',
  'Talked to someone',
  'Moved my body / went outside',
  'Tried to relax or rest',
  'Avoided it for now',
  'Used alcohol or something else to cope',
  'Not sure yet',
];

/** Picks 2-3 contextually relevant functioning areas rather than asking about all 6. */
function pickFunctioningAreas(moods: string[], contextAnswers: string[]): string[] {
  const lowerContext = contextAnswers.join(' ').toLowerCase();
  const lowerMoods = moods.join(' ').toLowerCase();
  const picked: string[] = [];
  const consider = (id: string, test: boolean) => { if (test && !picked.includes(id)) picked.push(id); };
  consider('work', lowerContext.includes('work') || lowerContext.includes('study'));
  consider('relationships', lowerContext.includes('relationship') || lowerContext.includes('people'));
  consider('social_activity', lowerMoods.includes('lonely') || lowerContext.includes('people'));
  consider('self_care', lowerMoods.includes('exhausted') || lowerMoods.includes('tired') || lowerMoods.includes('overwhelmed'));
  if (picked.length < 2) consider('household', true);
  if (picked.length < 2) consider('hobbies', true);
  return picked.slice(0, 3);
}



export default function CheckInFlow() {
  usePageMeta(PAGE_META.checkIn);
  const { t } = useTranslation('dashboard');
  const { user, profile } = useAuth();
  const { toast } = useToast();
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
        .select('id')
        .eq('user_id', user.id)
        .eq('entry_type', 'check_in')
        .gte('created_at', start.toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!cancelled && data?.id) setExistingRowId(data.id);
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
  const recordActionFeedback = async (value: string) => {
    setActionFeedback(value);
    const sameOrWorse = value === 'No different' || value === 'Difficult';
    setSameWorseCount((prev) => (sameOrWorse ? prev + 1 : 0));
    if (sameOrWorse) {
      // Fresh, different suggestions each time. Crisis support is only
      // surfaced after three consecutive same/worse answers (handled in Step5).
      void fetchAlternatives();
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
  const asksSleep = sleep === null;
  const buildPath = (opts: {
    distressed: boolean;
    sentence: boolean;
    stress: number | null;
    wellbeing: number | null;
  }): StepIdx[] => {
    const needsFollowUp =
      opts.distressed || (opts.stress !== null && opts.stress >= 4) || (opts.wellbeing !== null && opts.wellbeing <= 2);
    // Functioning impact ("how is this affecting your life") is treated as
    // essential rather than purely opportunistic — it always appears, but
    // only asks about 2-3 contextually-relevant areas (see
    // pickFunctioningAreas), never all of them.
    const steps: StepIdx[] = [0, 1, 5, 6, 9];
    if (needsFollowUp) steps.push(7);
    if (opts.distressed) steps.push(2, 10);
    if (opts.sentence) steps.push(3);
    steps.push(8, 4);
    return steps;
  };
  const computedPath = useMemo<StepIdx[]>(
    () => buildPath({ distressed, sentence: wantsSentence, stress, wellbeing }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [distressed, wantsSentence, stress, wellbeing],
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
    if (!user) return { id: null as string | null, plan: null as NextStepsPlan | null, analysis: null as CheckInAnalysis | null };
    const currentAnalysis = analyzeCheckInText([openingAnswer, oneSentence, allMoods.join(' '), moodCustom].filter(Boolean).join(' '));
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
    });
    const payload: any = {
      user_id: user.id,
      mode: 'flow_v1',
      entry_type: 'check_in',
      mood_int: wellbeing !== null ? wellbeing * 2 : currentAnalysis.moodInt,
      stress_int: stress !== null ? stress * 2 : currentAnalysis.stressInt,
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
      return { id: null, plan: initialPlan, analysis: currentAnalysis };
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
    return { id: data?.id ?? null, plan: initialPlan, analysis: currentAnalysis };
  };

  const personalizePlan = async (rowId: string | null, plan: NextStepsPlan, currentAnalysis: CheckInAnalysis) => {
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
      if (rows.length < 3) return;
      const lowBoth = rows.filter((r) => (r.data?.energy ?? 99) <= 2 && (r.data?.sleep ?? 99) <= 2).length;
      if (lowBoth >= 3) {
        setPatternNote(t('checkInFlow.patternNote'));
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
        nextPath = buildPath({ distressed: d, sentence: s, stress, wellbeing });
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
        const { id, plan, analysis: a } = await saveCheckIn();
        if (!id) return;
        setSavedRowId(id);
        if (plan) setNextPlan(plan);
        setStepIdx(4);
        setActiveCheckInPlan(id);
        void generateReflection(id);
        if (plan && a) void personalizePlan(id, plan, a);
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

// --- Step: vitals (wellbeing, energy, sleep) -----------------------------
function PickRow({ label, options, value, onChange }: {
  label: string;
  options: string[];
  value: number | null;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <p className="text-[14px] mb-2.5" style={{ color: INK }}>{label}</p>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((opt, i) => {
          const v = i + 1;
          const active = value === v;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(v)}
              aria-pressed={active}
              className="rounded-xl px-1 py-3 text-[12px] transition-colors"
              style={{
                background: active ? FOREST : 'transparent',
                color: active ? WHITE : INK_SOFT,
                border: `1px solid ${active ? FOREST : CREAM_DEEP}`,
                fontWeight: active ? 600 : 400,
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StepVitals({ wellbeing, setWellbeing, energy, setEnergy, sleep, setSleep, stress, setStress, askSleep, onContinue }: {
  wellbeing: number | null;
  setWellbeing: (v: number) => void;
  energy: number | null;
  setEnergy: (v: number) => void;
  sleep: number | null;
  setSleep: (v: number) => void;
  stress: number | null;
  setStress: (v: number) => void;
  askSleep: boolean;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  return (
    <div>
      <h2 className="font-display text-[26px] leading-tight mb-6" style={{ color: FOREST_DEEP }}>
        {t('checkInFlow.vitals.heading')}
      </h2>
      <div className="space-y-6">
        <PickRow
          label={t('checkInFlow.vitals.overallLabel')}
          options={t('checkInFlow.vitals.overallOptions', { returnObjects: true }) as string[]}
          value={wellbeing}
          onChange={setWellbeing}
        />
        <PickRow
          label={t('checkInFlow.vitals.energyLabel')}
          options={t('checkInFlow.vitals.energyOptions', { returnObjects: true }) as string[]}
          value={energy}
          onChange={setEnergy}
        />
        <PickRow
          label={t('checkInFlow.vitals.stressLabel')}
          options={t('checkInFlow.vitals.stressOptions', { returnObjects: true }) as string[]}
          value={stress}
          onChange={setStress}
        />
        {askSleep && (
          <PickRow
            label={t('checkInFlow.vitals.sleepLabel')}
            options={t('checkInFlow.vitals.sleepOptions', { returnObjects: true }) as string[]}
            value={sleep}
            onChange={setSleep}
          />
        )}
      </div>
      <ContinueButton onClick={onContinue} />
    </div>
  );
}

// --- AI-generated adaptive follow-up overlay -----------------------------
// Rendering logic modeled on TheraPulseCard's follow-up controls: scale ->
// numbered buttons, chips/buttons -> pills, always with a "something else"
// escape hatch so the user isn't boxed into the offered options.
function AdaptiveFollowUpOverlay({ loading, followUp, onAnswer }: {
  loading: boolean;
  followUp: AdaptiveFollowUp | null;
  onAnswer: (answerLabel: string | null) => void;
}) {
  const { t } = useTranslation('dashboard');
  if (loading) {
    return (
      <div className="py-10 text-center">
        <p className="text-[14px] italic" style={{ color: INK_SOFT }}>{t('checkInFlow.adaptiveFollowUp.thinking')}</p>
      </div>
    );
  }
  if (!followUp) return null;
  return (
    <div>
      <h2 className="font-display text-[24px] leading-tight mb-6" style={{ color: FOREST_DEEP }}>
        {followUp.text}
      </h2>
      {followUp.kind === 'scale' && followUp.scale ? (
        <div className="grid grid-cols-5 gap-1.5 mb-4">
          {Array.from({ length: followUp.scale.max - followUp.scale.min + 1 }, (_, i) => followUp.scale!.min + i).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onAnswer(String(v))}
              className="rounded-xl py-3 text-[14px] transition-colors"
              style={{ border: `1px solid ${CREAM_DEEP}`, color: INK }}
            >
              {v}
            </button>
          ))}
        </div>
      ) : (
        <div className="grid gap-2 mb-4">
          {(followUp.options ?? []).map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => onAnswer(opt.label)}
              className="rounded-xl px-4 py-3.5 text-[14px] text-left transition-colors"
              style={{ border: `1px solid ${CREAM_DEEP}`, color: INK }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={() => onAnswer(null)}
        className="text-[13px] underline"
        style={{ color: INK_SOFT }}
      >
        {t('checkInFlow.adaptiveFollowUp.skip')}
      </button>
    </div>
  );
}

const FUNCTIONING_SCALE = ['Not at all', 'A little', 'Somewhat', 'A lot', 'Severely'];

// --- Step: functioning impact (category 6) — "how is this affecting your
// life," not just "how do you feel." Only asks about 2-3 areas, picked
// contextually by pickFunctioningAreas, never all of them.
function StepFunctioning({ areas, values, onChange, onContinue }: {
  areas: string[];
  values: Record<string, number>;
  onChange: (areaId: string, v: number) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const labelFor = (id: string) => {
    const area = FUNCTIONING_AREAS.find((a) => a.id === id);
    return area ? optionLabel(t, area.label) : id;
  };
  const scale = t('checkInFlow.functioning.scale', { returnObjects: true }) as string[];
  return (
    <div>
      <h2 className="font-display text-[26px] leading-tight mb-2" style={{ color: FOREST_DEEP }}>
        {t('checkInFlow.functioning.heading')}
      </h2>
      <p className="text-[13px] mb-6" style={{ color: INK_SOFT }}>
        {t('checkInFlow.functioning.helper')}
      </p>
      <div className="space-y-6">
        {areas.map((id) => (
          <PickRow
            key={id}
            label={labelFor(id)}
            options={scale}
            value={values[id] ?? null}
            onChange={(v) => onChange(id, v)}
          />
        ))}
      </div>
      <ContinueButton onClick={onContinue} />
    </div>
  );
}

// --- Step: how long, and how manageable ----------------------------------
function OptionList({ options, value, onPick, labelFor }: {
  options: string[];
  value: string | null;
  onPick: (v: string) => void;
  labelFor?: (opt: string) => string;
}) {
  return (
    <div className="grid gap-2">
      {options.map((opt) => {
        const active = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onPick(opt)}
            aria-pressed={active}
            className="rounded-xl px-4 py-3.5 text-[14px] text-left transition-colors"
            style={{
              background: active ? FOREST : 'transparent',
              color: active ? WHITE : INK,
              border: `1px solid ${active ? FOREST : CREAM_DEEP}`,
            }}
          >
            {labelFor ? labelFor(opt) : opt}
          </button>
        );
      })}
    </div>
  );
}

function StepFollowUp({ duration, setDuration, manageability, setManageability, onContinue }: {
  duration: string | null;
  setDuration: (v: string) => void;
  manageability: string | null;
  setManageability: (v: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const labelFor = (opt: string) => optionLabel(t, opt);
  return (
    <div>
      <h2 className="font-display text-[26px] leading-tight mb-6" style={{ color: FOREST_DEEP }}>
        {t('checkInFlow.followUp.durationHeading')}
      </h2>
      <OptionList options={DURATION_OPTIONS} value={duration} onPick={setDuration} labelFor={labelFor} />
      <p className="text-[14px] mt-7 mb-2.5" style={{ color: INK }}>{t('checkInFlow.followUp.manageabilityLabel')}</p>
      <OptionList options={MANAGEABILITY_OPTIONS} value={manageability} onPick={setManageability} labelFor={labelFor} />
      <ContinueButton onClick={onContinue} disabled={!duration || !manageability} />
    </div>
  );
}

// --- Multi-select list with a typed "something else" ---------------------
function MultiOptionList({ options, selected, onToggle, custom, setCustom, placeholder }: {
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
  custom: string;
  setCustom: (v: string) => void;
  placeholder: string;
  labelFor?: (opt: string) => string;
}) {
  return (
    <div className="grid gap-2">
      {options.map((opt) => {
        const active = selected.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onToggle(opt)}
            aria-pressed={active}
            className="rounded-xl px-4 py-3.5 text-[14px] text-left transition-colors"
            style={{
              background: active ? FOREST : 'transparent',
              color: active ? WHITE : INK,
              border: `1px solid ${active ? FOREST : CREAM_DEEP}`,
            }}
          >
            {active ? '✓ ' : ''}{labelFor ? labelFor(opt) : opt}
          </button>
        );
      })}
      <input
        value={custom}
        onChange={(e) => setCustom(e.target.value)}
        placeholder={placeholder}
        className="rounded-xl px-4 py-3.5 text-[14px]"
        style={{ background: WHITE, color: INK, border: `1px solid ${CREAM_DEEP}` }}
      />
    </div>
  );
}

// --- Step: what would help today -----------------------------------------
function StepWhatHelps({ selected, onToggle, custom, setCustom, onContinue }: {
  selected: string[];
  onToggle: (v: string) => void;
  custom: string;
  setCustom: (v: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  return (
    <div>
      <h2 className="font-display text-[26px] leading-tight mb-6" style={{ color: FOREST_DEEP }}>
        {t('checkInFlow.whatHelps.heading')}
      </h2>
      <p className="text-[13px] mb-3" style={{ color: INK_SOFT }}>{t('checkInFlow.whatHelps.helper')}</p>
      <MultiOptionList
        options={HELP_OPTIONS}
        selected={selected}
        onToggle={onToggle}
        custom={custom}
        setCustom={setCustom}
        placeholder={t('checkInFlow.whatHelps.customPlaceholder')}
        labelFor={(opt) => optionLabel(t, opt)}
      />
      <ContinueButton onClick={onContinue} disabled={selected.length === 0 && custom.trim().length === 0} />
    </div>
  );
}


// --- Step: what is taking up the space -----------------------------------
function StepContext({ positive, selected, onToggle, custom, setCustom, onContinue }: {
  positive: boolean;
  selected: string[];
  onToggle: (v: string) => void;
  custom: string;
  setCustom: (v: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const options = positive ? CONTEXT_OPTIONS_GOOD : CONTEXT_OPTIONS_HARD;
  return (
    <div>
      <h2 className="font-display text-[26px] leading-tight mb-6" style={{ color: FOREST_DEEP }}>
        {positive ? t('checkInFlow.context.headingPositive') : t('checkInFlow.context.headingNegative')}
      </h2>
      <p className="text-[13px] mb-3" style={{ color: INK_SOFT }}>{t('checkInFlow.context.chooseAsManyAsFit')}</p>
      <MultiOptionList
        options={options}
        selected={selected}
        onToggle={onToggle}
        custom={custom}
        setCustom={setCustom}
        placeholder={t('checkInFlow.context.customPlaceholder')}
        labelFor={(opt) => optionLabel(t, opt)}
      />
      <ContinueButton onClick={onContinue} disabled={selected.length === 0 && custom.trim().length === 0} />
    </div>
  );
}


// --- Header --------------------------------------------------------------
function Header({ stepIdx, path, onExit, onBack, crisisSignal }: { stepIdx: number; path?: number[]; onExit: () => void; onBack: () => void; crisisSignal?: number }) {
  const { t } = useTranslation('dashboard');
  const dots = path && path.length ? path : [0, 1, 2, 3, 4];
  return (
    <header className="w-full px-5 pt-5 pb-3">
      {/* On the result screen, "Done for today" is the one exit that
          matters — back/X and step dots are dropped so it stays the single,
          prominent way out rather than competing with nav chrome. */}
      {stepIdx !== 4 && (
        <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          aria-label={stepIdx === 0 ? t('checkInFlow.header.closeCheckIn') : t('checkInFlow.header.previousStep')}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-colors hover:bg-black/5 tap-press"
          style={{ color: FOREST_DEEP }}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          {dots.map((i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full transition-colors"
              style={{ background: i === stepIdx ? SAGE : CREAM_DEEP }}
            />
          ))}
        </div>

        <button
          onClick={onExit}
          aria-label={t('checkInFlow.header.closeCheckIn')}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-colors hover:bg-black/5 tap-press"
          style={{ color: FOREST_DEEP }}
        >
          <X className="w-5 h-5" />
        </button>
        </div>
      )}
      <div className="w-full flex justify-center pt-2">
        <CrisisSupportLink openSignal={crisisSignal} />
      </div>
    </header>
  );
}

// --- Shared text input with voice ---------------------------------------
function TextWithVoice({
  value, onChange, onVoiceFilled, placeholder, rows = 4, onSubmit,
}: {
  value: string;
  onChange: (s: string) => void;
  onVoiceFilled: (s: string) => void;
  placeholder: string;
  rows?: number;
  onSubmit?: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const bestMimeType = () => {
    if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
    return [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/mpeg',
      'audio/wav',
    ].find((type) => MediaRecorder.isTypeSupported(type)) || '';
  };

  const startRec = async () => {
    if (busy || recording) return;
    setMicMessage(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        setMicMessage(t('checkInFlow.voice.micUnsupported'));
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = bestMimeType();
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      mediaRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
      rec.onstop = async () => {
        stopTracks();
        setRecording(false);
        if (!chunksRef.current.length) {
          setBusy(false);
          setMicMessage(t('checkInFlow.voice.emptyRecording'));
          return;
        }
        const blob = new Blob(chunksRef.current, { type: mime || rec.mimeType || 'audio/webm' });
        if (blob.size < 1500) {
          setBusy(false);
          setMicMessage(t('checkInFlow.voice.tooShort'));
          return;
        }
        setBusy(true);
        const text = await transcribeAudio(blob);
        if (text?.trim()) {
          onVoiceFilled(text.trim());
          setMicMessage(null);
        } else {
          setMicMessage(t('checkInFlow.voice.transcriptionFailed'));
        }
        setBusy(false);
      };
      rec.start(250);
      setRecording(true);
    } catch (e) {
      console.error('mic denied', e);
      setRecording(false);
      setBusy(false);
      stopTracks();
      setMicMessage(t('checkInFlow.voice.permissionDenied'));
    }
  };

  const stopRec = () => {
    if (mediaRef.current && mediaRef.current.state !== 'inactive') {
      setBusy(true);
      mediaRef.current.stop();
    }
    setRecording(false);
  };

  const toggleRecording = () => {
    if (recording) stopRec();
    else startRec();
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          ref={(el) => {
            if (!el) return;
            el.style.height = 'auto';
            el.style.height = `${Math.max(el.scrollHeight, rows * 24 + 24)}px`;
          }}
          onInput={(e) => {
            const el = e.currentTarget;
            el.style.height = 'auto';
            el.style.height = `${el.scrollHeight}px`;
          }}
          onKeyDown={(e) => {
            if (onSubmit && e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              onSubmit();
            }
          }}
          className="w-full px-4 py-3 pr-12 rounded-2xl border focus:outline-none focus:ring-2 transition-shadow resize-none overflow-hidden"
          style={{
            background: WHITE,
            borderColor: `${SAGE}55`,
            color: INK,
            fontFamily: "'Outfit', sans-serif",
            fontSize: 14,
            lineHeight: 1.5,
          }}
        />
        <button
          type="button"
          onClick={toggleRecording}
          disabled={busy}
          aria-label={recording ? t('checkInFlow.voice.stopRecording') : t('checkInFlow.voice.startRecording')}
          className="absolute bottom-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors"
          style={{ background: recording ? SAGE : SAGE_PALE, color: recording ? WHITE : FOREST_DEEP }}
        >
          {recording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
      </div>
      {busy && (
        <p className="text-[12px] text-center italic" style={{ color: INK_SOFT, fontFamily: "'Cormorant Garamond', serif" }}>
          {t('checkInFlow.voice.transcribing')}
        </p>
      )}
      {recording && !busy && (
        <p className="text-[12px] text-center italic" style={{ color: SAGE, fontFamily: "'Cormorant Garamond', serif" }}>
          {t('checkInFlow.voice.recordingCaption')}
        </p>
      )}
      {micMessage && !busy && !recording && (
        <p className="text-[12px] text-center" style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}>
          {micMessage}
        </p>
      )}
    </div>
  );
}

// --- Continue button -----------------------------------------------------
function ContinueButton({ onClick, disabled, label }: { onClick: () => void; disabled?: boolean; label?: string }) {
  const { t } = useTranslation('dashboard');
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="mt-8 mx-auto flex items-center gap-2 px-6 py-3 rounded-full transition-all disabled:opacity-40"
      style={{
        background: FOREST_DEEP,
        color: 'hsl(var(--cream))',
        fontFamily: "'Outfit', sans-serif",
        fontSize: 14,
        letterSpacing: 0.3,
      }}
    >
      <span>{label ?? t('checkInFlow.continueButton')}</span>
      <ArrowRight className="w-4 h-4" />
    </button>
  );
}

// --- Step 1 --------------------------------------------------------------
function Step1({ question, value, onChange, onVoiceFilled, onContinue }: {
  question: string;
  value: string;
  onChange: (s: string) => void;
  onVoiceFilled: (s: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  return (
    <div className="space-y-8 text-center">
      <h1
        className="italic px-2"
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          color: FOREST_DEEP,
          fontSize: 22,
          lineHeight: 1.35,
        }}
      >
        {question}
      </h1>
      <div className="text-left">
        <TextWithVoice
          value={value}
          onChange={onChange}
          onVoiceFilled={onVoiceFilled}
          placeholder={t('checkInFlow.step1.placeholder')}
          rows={5}
          onSubmit={onContinue}
        />
      </div>
      <div className="flex justify-center">
        <ContinueButton onClick={onContinue} />
      </div>
    </div>
  );
}

// --- Step 2 --------------------------------------------------------------
function Step2({
  selected, words, suggested, onToggle, showCustom, setShowCustom, custom, setCustom, onContinue,
}: {
  selected: string[];
  words?: string[];
  suggested?: string[];
  onToggle: (w: string) => void;
  showCustom: boolean;
  setShowCustom: (b: boolean) => void;
  custom: string;
  setCustom: (s: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const canContinue = selected.length > 0 || custom.trim().length > 0;
  const options = words && words.length ? words : MOOD_WORDS;
  return (
    <div className="space-y-8 text-center">
      <h1 className="italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: FOREST_DEEP, fontSize: 22 }}>
        {t('checkInFlow.step2.heading')}
      </h1>
      <p className="text-[13px]" style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}>
        {t('checkInFlow.step2.helper')}
      </p>

      <div className="flex flex-wrap justify-center gap-2">
        {options.map((w) => {

          const isOn = selected.includes(w);
          const isSuggested = suggested?.includes(w);
          return (
            <button
              key={w}
              onClick={() => onToggle(w)}
              className="px-4 py-2 rounded-full text-[14px] transition-colors"
              style={{
                background: isOn ? SAGE_PALE : WHITE,
                border: `1px solid ${isOn ? SAGE : isSuggested ? `${SAGE}88` : CREAM_DEEP}`,
                color: isOn ? FOREST_DEEP : INK_SOFT,
                fontFamily: "'Outfit', sans-serif",
              }}
            >
              {isOn ? '✓ ' : isSuggested ? '• ' : ''}{moodWordLabel(t, w)}
            </button>
          );
        })}
      </div>

      {!showCustom ? (
        <button
          onClick={() => setShowCustom(true)}
          className="text-[13px] underline-offset-4 hover:underline"
          style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}
        >
          {t('checkInFlow.step2.showCustom')}
        </button>
      ) : (
        <div className="max-w-sm mx-auto">
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder={t('checkInFlow.step2.customPlaceholder')}
            className="w-full px-4 py-3 rounded-full border text-center"
            style={{
              background: WHITE,
              borderColor: `${SAGE}55`,
              color: INK,
              fontFamily: "'Outfit', sans-serif",
              fontSize: 14,
            }}
          />
        </div>
      )}

      <div className="flex justify-center">
        <ContinueButton onClick={onContinue} disabled={!canContinue} />
      </div>
    </div>
  );
}

// --- Step 3 --------------------------------------------------------------
function Step3({ selected, onToggle, onContinue }: {
  selected: string[];
  onToggle: (id: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const activePrompt = useMemo(() => {
    const last = selected[selected.length - 1];
    const zone = BODY_ZONES.find((z) => z.id === last);
    return zone ? t(`checkInFlow.bodyZones.${zone.id}`) : t('checkInFlow.step3.defaultPrompt');
  }, [selected, t]);

  return (
    <div className="space-y-8 text-center">
      <h1 className="italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: FOREST_DEEP, fontSize: 22 }}>
        {t('checkInFlow.step3.heading')}
      </h1>

      <div className="flex justify-center">
        <BodyOutline selected={selected} onToggle={onToggle} />
      </div>

      <p className="italic px-6" style={{ fontFamily: "'Cormorant Garamond', serif", color: INK_SOFT, fontSize: 16 }}>
        {activePrompt}
      </p>

      <div className="flex justify-center">
        <ContinueButton onClick={onContinue} />
      </div>
    </div>
  );
}

function BodyOutline({ selected, onToggle }: { selected: string[]; onToggle: (id: string) => void }) {
  const { t } = useTranslation('dashboard');
  const isOn = (id: string) => selected.includes(id);
  const stroke = FOREST_DEEP;
  const fillOn = SAGE_PALE;
  const fillOff = 'transparent';

  return (
    <svg viewBox="0 0 200 360" width={200} height={360} aria-label={t('checkInFlow.step3.ariaBodyOutline')}>
      {/* Outline silhouette (very minimal) */}
      <g fill="none" stroke={stroke} strokeWidth={1.2}>
        {/* Head */}
        <circle cx="100" cy="40" r="22" />
        {/* Neck */}
        <line x1="100" y1="62" x2="100" y2="78" />
        {/* Torso */}
        <path d="M65,90 Q100,80 135,90 L132,200 Q100,210 68,200 Z" />
        {/* Arms */}
        <path d="M65,92 L40,170" />
        <path d="M135,92 L160,170" />
        {/* Hands */}
        <circle cx="38" cy="180" r="8" />
        <circle cx="162" cy="180" r="8" />
        {/* Legs */}
        <path d="M82,210 L78,330" />
        <path d="M118,210 L122,330" />
        {/* Feet */}
        <ellipse cx="75" cy="335" rx="10" ry="5" />
        <ellipse cx="125" cy="335" rx="10" ry="5" />
      </g>

      {/* Tappable zones */}
      <ZoneCircle cx={100} cy={40} r={22} on={isOn('head')} onClick={() => onToggle('head')} fillOn={fillOn} fillOff={fillOff} stroke={SAGE} />
      <ZoneShoulders on={isOn('shoulders')} onClick={() => onToggle('shoulders')} fillOn={fillOn} fillOff="transparent" stroke={SAGE} />
      <ZoneCircle cx={100} cy={110} r={22} on={isOn('throat_chest')} onClick={() => onToggle('throat_chest')} fillOn={fillOn} fillOff={fillOff} stroke={SAGE} label={t('checkInFlow.step3.ariaChest')} />
      <ZoneCircle cx={100} cy={170} r={20} on={isOn('stomach')} onClick={() => onToggle('stomach')} fillOn={fillOn} fillOff={fillOff} stroke={SAGE} label={t('checkInFlow.step3.ariaStomach')} />
      <ZoneCircle cx={38} cy={180} r={14} on={isOn('hands')} onClick={() => onToggle('hands')} fillOn={fillOn} fillOff={fillOff} stroke={SAGE} />
      <ZoneCircle cx={162} cy={180} r={14} on={isOn('hands')} onClick={() => onToggle('hands')} fillOn={fillOn} fillOff={fillOff} stroke={SAGE} />
      <ZoneCircle cx={100} cy={280} r={36} on={isOn('legs')} onClick={() => onToggle('legs')} fillOn={fillOn} fillOff={fillOff} stroke={SAGE} />
    </svg>
  );
}

function ZoneShoulders({ on, onClick, fillOn, fillOff, stroke }: {
  on: boolean; onClick: () => void; fillOn: string; fillOff: string; stroke: string;
}) {
  const { t } = useTranslation('dashboard');
  return (
    <g style={{ cursor: 'pointer' }} onClick={onClick} aria-label={t('checkInFlow.step3.ariaShoulders')}>
      <ellipse cx={72} cy={91} rx={18} ry={12} fill={on ? fillOn : fillOff} stroke={on ? stroke : 'transparent'} strokeWidth={1.5} strokeDasharray="3,3" opacity={on ? 0.85 : 1} />
      <ellipse cx={128} cy={91} rx={18} ry={12} fill={on ? fillOn : fillOff} stroke={on ? stroke : 'transparent'} strokeWidth={1.5} strokeDasharray="3,3" opacity={on ? 0.85 : 1} />
      <ellipse cx={72} cy={91} rx={24} ry={18} fill="transparent" />
      <ellipse cx={128} cy={91} rx={24} ry={18} fill="transparent" />
    </g>
  );
}

function ZoneCircle({ cx, cy, r, on, onClick, fillOn, fillOff, stroke, strokeDasharray, label }: {
  cx: number; cy: number; r: number; on: boolean; onClick: () => void;
  fillOn: string; fillOff: string; stroke: string; strokeDasharray?: string; label?: string;
}) {
  return (
    <g style={{ cursor: 'pointer' }} onClick={onClick} aria-label={label}>
      <circle
        cx={cx} cy={cy} r={r}
        fill={on ? fillOn : fillOff}
        stroke={on ? stroke : 'transparent'}
        strokeWidth={1.5}
        strokeDasharray={strokeDasharray}
        opacity={on ? 0.85 : 1}
      />
      {/* Invisible larger hit target */}
      <circle cx={cx} cy={cy} r={r + 6} fill="transparent" />
    </g>
  );
}

// --- Step 4 --------------------------------------------------------------
function Step4({ stem, value, onChange, onVoiceFilled, onContinue }: {
  stem: string;
  value: string;
  onChange: (s: string) => void;
  onVoiceFilled: (s: string) => void;
  onContinue: () => void;
}) {
  const { t } = useTranslation('dashboard');
  return (
    <div className="space-y-8 text-center">
      <h1 className="italic px-2" style={{ fontFamily: "'Cormorant Garamond', serif", color: FOREST_DEEP, fontSize: 22 }}>
        {stem}
      </h1>
      <div className="text-left">
        <TextWithVoice
          value={value}
          onChange={onChange}
          onVoiceFilled={onVoiceFilled}
          placeholder={t('checkInFlow.step4.placeholder')}
          rows={3}
          onSubmit={onContinue}
        />
      </div>
      <div className="flex justify-center">
        <ContinueButton onClick={onContinue} />
      </div>
    </div>
  );
}

// --- Step 5 --------------------------------------------------------------
function Step5({ reflection, loading, plan, personalizing, completedStepIds, noticed, showFeedback, feedback, onFeedback, onViewWellbeing, onPickStep, onTalkToThera, onDone, loadingAlternatives, showCrisis, onGetHelp, patternNote, who5Due, onOfferWho5, onContinueWithFocus, onGetOtherRecommendation, sameWorse }: {
  reflection: string;
  loading: boolean;
  plan: NextStepsPlan | null;
  personalizing: boolean;
  completedStepIds: string[];
  noticed?: { label: string; value: string }[];
  showFeedback: boolean;
  feedback: string | null;
  onFeedback: (v: string) => void;
  onViewWellbeing: () => void;
  onPickStep: (step: NextStep) => void;
  onTalkToThera: () => void;
  onDone: () => void;
  loadingAlternatives?: boolean;
  showCrisis?: boolean;
  onGetHelp?: () => void;
  /** Repeated-pattern detection (category 3.2 of the adaptive engine) — a
   * plain-language note when the same signal has shown up several times
   * recently. Never forces anything; onOfferWho5 is a separate, optional
   * offer for the same moment. */
  patternNote?: string | null;
  who5Due?: boolean;
  onOfferWho5?: () => void;
  /** Generate fresh actions for the same focus area. */
  onContinueWithFocus?: () => void;
  /** Fetch different alternatives (only offered when feeling same/worse). */
  onGetOtherRecommendation?: () => void;
  /** True when the last feedback was "No different" or "Difficult". */
  sameWorse?: boolean;
}) {
  const { t } = useTranslation('dashboard');

  return (
    <div className="space-y-8 text-center">
      <p className="eyebrow" style={{ color: FOREST }}>{t('checkInFlow.result.whatWeHeard')}</p>

      {loading ? (
        <p className="italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: INK_SOFT, fontSize: 18 }}>
          {t('checkInFlow.result.oneMoment')}
        </p>
      ) : (
        <p
          className="italic px-2"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: FOREST_DEEP,
            fontSize: 22,
            lineHeight: 1.5,
            maxWidth: 520,
            margin: '0 auto',
          }}
        >
          {reflection}
        </p>
      )}

      {noticed && noticed.length > 0 && (
        <div className="text-left rounded-2xl p-4" style={{ border: `1px solid ${SAGE}33`, background: WHITE }}>
          <p className="eyebrow mb-3" style={{ color: FOREST }}>{t('checkInFlow.result.whatWeNoticed')}</p>
          <div className="space-y-1.5">
            {noticed.map((n) => (
              <div key={n.label} className="flex items-baseline justify-between gap-4">
                <span className="text-[13px]" style={{ color: INK_SOFT }}>{n.label}</span>
                <span className="text-[13px] text-right" style={{ color: FOREST_DEEP, fontWeight: 500 }}>{n.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {patternNote && (
        <div className="text-left rounded-2xl p-4" style={{ border: `1px solid ${SAGE}33`, background: WHITE }}>
          <p className="eyebrow mb-2" style={{ color: FOREST }}>{t('checkInFlow.result.patternWorthNaming')}</p>
          <p className="text-[13.5px]" style={{ color: INK }}>{patternNote}</p>
        </div>
      )}

      {who5Due && onOfferWho5 && (
        <div className="text-left rounded-2xl p-4" style={{ border: `1px solid ${SAGE}33`, background: WHITE }}>
          <p className="eyebrow mb-2" style={{ color: FOREST }}>{t('checkInFlow.result.validatedTitle')}</p>
          <p className="text-[13.5px] mb-3" style={{ color: INK }}>
            {t('checkInFlow.result.validatedBody')}
          </p>
          <button
            type="button"
            onClick={onOfferWho5}
            className="text-[13px] font-medium underline"
            style={{ color: FOREST }}
          >
            {t('checkInFlow.result.takeWho5')}
          </button>
        </div>
      )}

      {!loading && (!plan || plan.steps.length === 0) && (
        <p className="text-[14px]" style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}>
          {t('checkInFlow.result.doingOkay')}
        </p>
      )}


      {plan && plan.steps.length > 0 && (
        <div className="pt-2 space-y-3 text-left">
          <p
            className="text-center eyebrow"
            style={{ color: FOREST, opacity: personalizing || loadingAlternatives ? 0.6 : 1 }}
          >
            {personalizing
              ? t('checkInFlow.result.shapingNextSteps')
              : loadingAlternatives
                ? t('checkInFlow.result.findingDifferent')
                : (plan.theme || t('checkInFlow.result.whatMightHelpNext'))}
          </p>
          {[...plan.steps]
            .sort((a, b) => Number(completedStepIds.includes(a.id)) - Number(completedStepIds.includes(b.id)))
            .map((s) => {
            const done = completedStepIds.includes(s.id);
            return (
            <button
              key={s.id}
              type="button"
              onClick={() => onPickStep(s)}
              className="w-full text-left rounded-2xl p-4 transition-colors bg-card hover:bg-card/80"
              style={{
                border: `1px solid ${SAGE}33`,
                opacity: done ? 0.6 : 1,
              }}
            >
              <p
                className="text-[11px] uppercase tracking-wider mb-1"
                style={{ color: SAGE, fontFamily: "'Outfit', sans-serif", letterSpacing: 1 }}
              >
                {done ? t('checkInFlow.result.done') : s.when}
              </p>
              <p
                className="text-[15px] mb-1"
                style={{ color: FOREST_DEEP, fontFamily: "'Outfit', sans-serif", fontWeight: 500 }}
              >
                {s.title}
              </p>
              <p
                className="text-[13px] mb-3"
                style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif", lineHeight: 1.5 }}
              >
                {s.detail}
              </p>
              <span
                className="inline-flex items-center gap-1.5 text-[13px]"
                style={{ color: FOREST_DEEP, fontFamily: "'Outfit', sans-serif" }}
              >
                {done ? t('checkInFlow.result.doItAgain') : s.cta}
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
            );
          })}
        </div>
      )}

      {showFeedback && (
        <div className="rounded-2xl p-4 text-left" style={{ border: `1px solid ${SAGE}33`, background: WHITE }}>
          <p className="eyebrow mb-1" style={{ color: FOREST }}>{t('checkInFlow.result.doneForTodayEyebrow')}</p>
          <p className="text-[14px] mb-3" style={{ color: INK, fontFamily: "'Outfit', sans-serif" }}>{t('checkInFlow.result.howDidThatFeel')}</p>
          <div className="grid grid-cols-2 gap-2">
            {FEEL_NOW_OPTIONS.map((opt) => {
              const active = feedback === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onFeedback(opt)}
                  aria-pressed={active}
                  className="rounded-xl px-3 py-3 text-[13px] transition-colors"
                  style={{
                    background: active ? FOREST : 'transparent',
                    color: active ? WHITE : INK,
                    border: `1px solid ${active ? FOREST : CREAM_DEEP}`,
                  }}
                >
                  {optionLabel(t, opt)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showCrisis && (
        <div className="rounded-2xl p-4 text-left space-y-2" style={{ border: '1px solid hsl(var(--destructive) / 0.3)', background: 'hsl(var(--destructive) / 0.05)' }}>
          <p className="text-[14px] font-medium" style={{ color: 'hsl(var(--destructive))', fontFamily: "'Outfit', sans-serif" }}>
            {t('checkInFlow.result.notShiftingHeading')}
          </p>
          <p className="text-[13px] leading-relaxed" style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}>
            {t('checkInFlow.result.notShiftingBody')}
          </p>
          <button
            type="button"
            onClick={onGetHelp}
            className="text-[13px] underline underline-offset-4"
            style={{ color: 'hsl(var(--destructive))', fontFamily: "'Outfit', sans-serif" }}
          >
            {t('checkInFlow.result.seeSupportOptions')}
          </button>
        </div>
      )}

      <div className="flex flex-col items-center gap-3 pt-4">
        <button
          onClick={onTalkToThera}
          disabled={loading}
          className="px-6 py-3 rounded-full transition-all disabled:opacity-40"
          style={{
            background: FOREST_DEEP,
            color: 'hsl(var(--cream))',
            fontFamily: "'Outfit', sans-serif",
            fontSize: 14,
          }}
        >
          {t('checkInFlow.result.talkToTheraAboutThis')}
        </button>
        <button
          onClick={onViewWellbeing}
          className="text-[13px] underline-offset-4 hover:underline"
          style={{ color: FOREST, fontFamily: "'Outfit', sans-serif" }}
        >
          {t('checkInFlow.result.viewMyWellbeing')}
        </button>
        <button
          onClick={onDone}
          className="text-[14px] underline-offset-4 hover:underline"
          style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}
        >
          {t('checkInFlow.result.doneForTodayButton')}
        </button>
      </div>

    </div>
  );
}
