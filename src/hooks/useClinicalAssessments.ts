import { useState, useEffect, useCallback, useMemo } from 'react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { subWeeks, isAfter } from 'date-fns';

export type AssessmentType = 'phq9' | 'gad7' | 'who5' | 'dass21' | 'core10' | 'ors' | 'srs';
export type SeverityLevel = 'minimal' | 'mild' | 'moderate' | 'moderately_severe' | 'severe';

export interface ClinicalAssessment {
  id: string;
  user_id: string;
  assessment_type: AssessmentType;
  total_score: number;
  severity: SeverityLevel;
  responses: number[];
  created_at: string;
}

export interface AssessmentQuestion {
  id: number;
  reverseScored?: boolean; // for CORE-10 wellbeing items
}

/** Resolves a question's text from assessments:clinicalQuestions.<type>.<id> at render time, in the app's current language. */
function questionText(t: TFunction, type: AssessmentType, id: number): string {
  return t(`assessments:clinicalQuestions.${type}.${id}`);
}

function withText(t: TFunction, type: AssessmentType, questions: AssessmentQuestion[]): (AssessmentQuestion & { text: string })[] {
  return questions.map((q) => ({ ...q, text: questionText(t, type, q.id) }));
}

// PHQ-9 Questions (Patient Health Questionnaire-9)
export const PHQ9_QUESTIONS: AssessmentQuestion[] = [
  { id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }, { id: 6 }, { id: 7 }, { id: 8 }, { id: 9 },
];

// GAD-7 Questions (Generalized Anxiety Disorder-7)
export const GAD7_QUESTIONS: AssessmentQuestion[] = [
  { id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }, { id: 6 }, { id: 7 },
];

// WHO-5 Questions (WHO Wellbeing Index)
export const WHO5_QUESTIONS: AssessmentQuestion[] = [
  { id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 },
];

// DASS-21 Questions (Depression Anxiety Stress Scales — 21 items)
// Items 1,3,5,10,13,16,17 → Depression subscale (0-indexed: 0,2,4,9,12,15,16)
// Items 2,4,7,9,15,19,20 → Anxiety subscale (0-indexed: 1,3,6,8,14,18,19)
// Items 6,8,11,12,14,18,21 → Stress subscale (0-indexed: 5,7,10,11,13,17,20)
export const DASS21_QUESTIONS: AssessmentQuestion[] = Array.from({ length: 21 }, (_, i) => ({ id: i + 1 }));

// DASS-21 subscale indices (0-indexed)
export const DASS21_DEPRESSION_INDICES = [2, 4, 9, 12, 15, 16, 20];
export const DASS21_ANXIETY_INDICES = [1, 3, 6, 8, 14, 18, 19];
export const DASS21_STRESS_INDICES = [0, 5, 7, 10, 11, 13, 17];

export interface DASS21Subscores {
  depression: number;
  anxiety: number;
  stress: number;
}

export function getDASS21Subscores(responses: number[]): DASS21Subscores {
  const sumIndices = (indices: number[]) =>
    indices.reduce((sum, i) => sum + (responses[i] ?? 0), 0) * 2; // × 2 for 42-item norm
  return {
    depression: sumIndices(DASS21_DEPRESSION_INDICES),
    anxiety: sumIndices(DASS21_ANXIETY_INDICES),
    stress: sumIndices(DASS21_STRESS_INDICES),
  };
}

// CORE-10 Questions (10 items, 0–4 scale)
// Items 1 & 5 are positively worded → reverse-scored (4 − response)
export const CORE10_QUESTIONS: AssessmentQuestion[] = [
  { id: 1, reverseScored: true },
  { id: 2 }, { id: 3 }, { id: 4 },
  { id: 5, reverseScored: true },
  { id: 6 }, { id: 7 }, { id: 8 }, { id: 9 }, { id: 10 },
];

function fourPointOptions(t: TFunction) {
  return [
    { value: 0, label: t('assessments:options.notAtAll') },
    { value: 1, label: t('assessments:options.severalDays') },
    { value: 2, label: t('assessments:options.moreThanHalf') },
    { value: 3, label: t('assessments:options.nearlyEveryDay') },
  ];
}

// WHO-5 uses a 0–5 scale
function who5Options(t: TFunction) {
  return [
    { value: 0, label: t('assessments:clinicalOptions.who5.atNoTime') },
    { value: 1, label: t('assessments:clinicalOptions.who5.someOfTime') },
    { value: 2, label: t('assessments:clinicalOptions.who5.lessThanHalf') },
    { value: 3, label: t('assessments:clinicalOptions.who5.moreThanHalf') },
    { value: 4, label: t('assessments:clinicalOptions.who5.mostOfTime') },
    { value: 5, label: t('assessments:clinicalOptions.who5.allOfTime') },
  ];
}

// DASS-21 uses a 0–3 frequency scale
function dass21Options(t: TFunction) {
  return [
    { value: 0, label: t('assessments:clinicalOptions.dass21.didNotApply') },
    { value: 1, label: t('assessments:clinicalOptions.dass21.someDegree') },
    { value: 2, label: t('assessments:clinicalOptions.dass21.considerableDegree') },
    { value: 3, label: t('assessments:clinicalOptions.dass21.veryMuch') },
  ];
}

// CORE-10 uses a 0–4 frequency scale
function core10Options(t: TFunction) {
  return [
    { value: 0, label: t('assessments:clinicalOptions.core10.notAtAll') },
    { value: 1, label: t('assessments:clinicalOptions.core10.onlyOccasionally') },
    { value: 2, label: t('assessments:clinicalOptions.core10.sometimes') },
    { value: 3, label: t('assessments:clinicalOptions.core10.often') },
    { value: 4, label: t('assessments:clinicalOptions.core10.mostOrAll') },
  ];
}

// ORS Questions (Outcome Rating Scale — 4 visual analog items, 0–10)
export const ORS_QUESTIONS: AssessmentQuestion[] = [
  { id: 1 }, { id: 2 }, { id: 3 }, { id: 4 },
];

// SRS Questions (Session Rating Scale — 4 visual analog items, 0–10)
export const SRS_QUESTIONS: AssessmentQuestion[] = [
  { id: 1 }, { id: 2 }, { id: 3 }, { id: 4 },
];

// ORS/SRS use a 0–10 visual analog scale
function vasOptions(t: TFunction) {
  return Array.from({ length: 11 }, (_, i) => ({
    value: i,
    label: i === 0 ? t('assessments:clinicalOptions.vasMin') : i === 10 ? t('assessments:clinicalOptions.vasMax') : String(i),
  }));
}

// ─── Severity functions ───────────────────────────────────────────────────────

export function getPHQ9Severity(score: number): SeverityLevel {
  if (score <= 4) return 'minimal';
  if (score <= 9) return 'mild';
  if (score <= 14) return 'moderate';
  if (score <= 19) return 'moderately_severe';
  return 'severe';
}

export function getGAD7Severity(score: number): SeverityLevel {
  if (score <= 4) return 'minimal';
  if (score <= 9) return 'mild';
  if (score <= 14) return 'moderate';
  return 'severe';
}

export function getWHO5Severity(score: number): SeverityLevel {
  const percentage = score * 4;
  if (percentage >= 51) return 'minimal';
  if (percentage >= 29) return 'mild';
  return 'moderate';
}

export function getWHO5Percentage(score: number): number {
  return score * 4;
}

// DASS-21. based on combined total (for overall severity label)
export function getDASS21Severity(score: number): SeverityLevel {
  // Combined max = 126 (42×3). Use depression subscale equivalent for overall
  // Here we map total raw (0–63) to severity tiers loosely
  if (score <= 12) return 'minimal';
  if (score <= 24) return 'mild';
  if (score <= 36) return 'moderate';
  if (score <= 48) return 'moderately_severe';
  return 'severe';
}

export function getDASS21SubscoreSeverity(
  subscale: 'depression' | 'anxiety' | 'stress',
  normScore: number
): SeverityLevel {
  if (subscale === 'depression') {
    if (normScore <= 9) return 'minimal';
    if (normScore <= 13) return 'mild';
    if (normScore <= 20) return 'moderate';
    if (normScore <= 27) return 'moderately_severe';
    return 'severe';
  }
  if (subscale === 'anxiety') {
    if (normScore <= 7) return 'minimal';
    if (normScore <= 9) return 'mild';
    if (normScore <= 14) return 'moderate';
    if (normScore <= 19) return 'moderately_severe';
    return 'severe';
  }
  // stress
  if (normScore <= 14) return 'minimal';
  if (normScore <= 18) return 'mild';
  if (normScore <= 25) return 'moderate';
  if (normScore <= 33) return 'moderately_severe';
  return 'severe';
}

// CORE-10 — total / 10 = mean (clinical reference is on mean score)
export function getCORE10Score(responses: number[]): number {
  const questions = CORE10_QUESTIONS;
  return responses.reduce((sum, r, i) => {
    const reversed = questions[i]?.reverseScored ? 4 - r : r;
    return sum + reversed;
  }, 0);
}

export function getCORE10Severity(score: number): SeverityLevel {
  // Score is total (0–40)
  const mean = score / 10;
  if (mean <= 0.5) return 'minimal';
  if (mean <= 1.0) return 'mild';
  if (mean <= 1.4) return 'mild';
  if (mean <= 1.9) return 'moderate';
  if (mean <= 2.4) return 'moderately_severe';
  return 'severe';
}

// ORS — clinical cutoff is 25 (scores below indicate concern)
export function getORSSeverity(score: number): SeverityLevel {
  if (score >= 33) return 'minimal';
  if (score >= 25) return 'mild';
  if (score >= 15) return 'moderate';
  return 'severe';
}

// SRS — clinical cutoff is 36 (scores below indicate alliance issue)
export function getSRSSeverity(score: number): SeverityLevel {
  if (score >= 36) return 'minimal';
  if (score >= 28) return 'mild';
  if (score >= 20) return 'moderate';
  return 'severe';
}

// ─── Label & colour helpers ───────────────────────────────────────────────────

export function getSeverityLabel(t: TFunction, severity: SeverityLevel, isWho5 = false): string {
  if (isWho5) {
    return t(`assessments:clinicalSeverity.who5.${severity}`);
  }
  const key = severity === 'moderately_severe' ? 'moderatelySevere' : severity;
  return t(`assessments:results.${key}`);
}

const SEVERITY_EXPLANATIONS: Record<AssessmentType, Partial<Record<SeverityLevel, string>>> = {
  phq9: {
    minimal: 'Your answers suggest little to no sign of depression right now.',
    mild: "Your answers suggest some mild depressive symptoms — worth keeping an eye on.",
    moderate: "Your answers suggest a moderate level of depressive symptoms, worth talking through with a professional.",
    moderately_severe: 'Your answers suggest a fairly high level of depressive symptoms. Talking to a therapist or doctor is a good next step.',
    severe: "Your answers suggest a severe level of depressive symptoms. Please consider reaching out to a mental health professional soon — and if you're in crisis, use the crisis support options below.",
  },
  gad7: {
    minimal: 'Your answers suggest little to no sign of anxiety right now.',
    mild: 'Your answers suggest some mild anxiety — worth keeping an eye on.',
    moderate: 'Your answers suggest a moderate level of anxiety, worth talking through with a professional.',
    severe: 'Your answers suggest a high level of anxiety. Please consider reaching out to a mental health professional.',
  },
  who5: {
    minimal: 'Your answers suggest your overall wellbeing is in a good place right now.',
    mild: "Your answers suggest your wellbeing is below average right now — there may be room to add more support into your week.",
    moderate: "Your answers suggest your wellbeing is quite low right now. This can be a sign it's worth leaning on extra support, including a professional if it stays this way.",
  },
  dass21: {
    minimal: 'Your combined score suggests things are mostly manageable across depression, anxiety and stress right now.',
    mild: "Your combined score suggests some mild strain — the breakdown below shows which area it's coming from most.",
    moderate: 'Your combined score suggests a moderate level of strain. The breakdown below shows where it’s concentrated.',
    moderately_severe: 'Your combined score suggests a fairly high level of strain across these areas.',
    severe: "Your combined score suggests a high level of strain. Please consider talking to a professional about this — see the breakdown below for where it's coming from.",
  },
  core10: {
    minimal: "Your answers suggest you're doing well, with very little distress right now.",
    mild: 'Your answers suggest a low level of distress — within a fairly typical range.',
    moderate: 'Your answers suggest a moderate level of distress that’s worth paying attention to.',
    moderately_severe: 'Your answers suggest a fairly high level of distress.',
    severe: 'Your answers suggest a high level of distress. Please consider talking to a mental health professional soon.',
  },
  ors: {
    minimal: 'Your score suggests things are going well across the areas that matter to you.',
    mild: 'Your score is around where most people land — things are fairly steady.',
    moderate: 'Your score is below the typical range, suggesting things have been harder lately.',
    severe: 'Your score is notably low, suggesting real difficulty across these areas right now — worth raising with your therapist.',
  },
  srs: {
    minimal: "Your score suggests today's session felt like a good fit for you.",
    mild: 'Your score suggests the session was okay, with a little room to adjust.',
    moderate: "Your score suggests something about today's session didn't quite work for you — it's worth mentioning to your therapist.",
    severe: 'Your score suggests today’s session didn’t feel like a good fit. Please consider telling your therapist directly — this scale exists so you can.',
  },
};

/** The question in each check-up that asks about hurting yourself (position in the list). */
const SELF_HARM_QUESTION: Partial<Record<AssessmentType, number>> = { phq9: 8, core10: 7 };
export const isSelfHarmQuestion = (type: AssessmentType, index: number) => SELF_HARM_QUESTION[type] === index;
/** Any answer above "not at all" counts, however low the total score is. */
export function reportsSelfHarm(type: AssessmentType, responses: number[]): boolean {
  const index = SELF_HARM_QUESTION[type];
  return index !== undefined && (responses[index] ?? 0) > 0;
}

/** A plain-English sentence for what this score/severity actually means — the
 * results screen otherwise shows only a number and a clinical-sounding label
 * ("Moderate · 12/27"), which tells most people nothing on its own. */
export function getSeverityExplanation(t: TFunction, type: AssessmentType, severity: SeverityLevel): string {
  const key = severity === 'moderately_severe' ? 'moderatelySevere' : severity;
  const fallback = SEVERITY_EXPLANATIONS[type]?.[severity] ?? '';
  return t(`assessments:results.explain.${type}.${key}`, fallback);
}

export function getSeverityColor(severity: SeverityLevel, isWho5 = false): string {
  if (isWho5) {
    const colors: Record<SeverityLevel, string> = {
      minimal: 'text-green-600',
      mild: 'text-yellow-600',
      moderate: 'text-orange-500',
      moderately_severe: 'text-orange-600',
      severe: 'text-red-600',
    };
    return colors[severity];
  }
  const colors: Record<SeverityLevel, string> = {
    minimal: 'text-green-600',
    mild: 'text-yellow-600',
    moderate: 'text-orange-500',
    moderately_severe: 'text-orange-600',
    severe: 'text-red-600',
  };
  return colors[severity];
}

export function getSeverityBgColor(severity: SeverityLevel, isWho5 = false): string {
  if (isWho5) {
    const colors: Record<SeverityLevel, string> = {
      minimal: 'bg-green-100 text-green-800',
      mild: 'bg-yellow-100 text-yellow-800',
      moderate: 'bg-orange-100 text-orange-800',
      moderately_severe: 'bg-orange-200 text-orange-900',
      severe: 'bg-red-100 text-red-800',
    };
    return colors[severity];
  }
  const colors: Record<SeverityLevel, string> = {
    minimal: 'bg-green-100 text-green-800',
    mild: 'bg-yellow-100 text-yellow-800',
    moderate: 'bg-orange-100 text-orange-800',
    moderately_severe: 'bg-orange-200 text-orange-900',
    severe: 'bg-red-100 text-red-800',
  };
  return colors[severity];
}

// ─── Assessment info map ──────────────────────────────────────────────────────

export function getAssessmentInfo(t: TFunction, type: AssessmentType) {
  const info = (key: 'name' | 'fullName' | 'description') => t(`assessments:clinicalInfo.${type}.${key}`);
  if (type === 'phq9') {
    return {
      name: info('name'),
      fullName: info('fullName'),
      description: info('description'),
      questions: withText(t, type, PHQ9_QUESTIONS),
      maxScore: 27,
      getSeverity: getPHQ9Severity,
      responseOptions: fourPointOptions(t),
      isInverted: false,
      isDASS21: false,
      isCORE10: false,
    };
  }
  if (type === 'who5') {
    return {
      name: info('name'),
      fullName: info('fullName'),
      description: info('description'),
      questions: withText(t, type, WHO5_QUESTIONS),
      maxScore: 25,
      getSeverity: getWHO5Severity,
      responseOptions: who5Options(t),
      isInverted: true,
      isDASS21: false,
      isCORE10: false,
    };
  }
  if (type === 'dass21') {
    return {
      name: info('name'),
      fullName: info('fullName'),
      description: info('description'),
      questions: withText(t, type, DASS21_QUESTIONS),
      maxScore: 63,
      getSeverity: getDASS21Severity,
      responseOptions: dass21Options(t),
      isInverted: false,
      isDASS21: true,
      isCORE10: false,
    };
  }
  if (type === 'core10') {
    return {
      name: info('name'),
      fullName: info('fullName'),
      description: info('description'),
      questions: withText(t, type, CORE10_QUESTIONS),
      maxScore: 40,
      getSeverity: getCORE10Severity,
      responseOptions: core10Options(t),
      isInverted: false,
      isDASS21: false,
      isCORE10: true,
    };
  }
  if (type === 'ors') {
    return {
      name: info('name'),
      fullName: info('fullName'),
      description: info('description'),
      questions: withText(t, type, ORS_QUESTIONS),
      maxScore: 40,
      getSeverity: getORSSeverity,
      responseOptions: vasOptions(t),
      isInverted: true,
      isDASS21: false,
      isCORE10: false,
    };
  }
  if (type === 'srs') {
    return {
      name: info('name'),
      fullName: info('fullName'),
      description: info('description'),
      questions: withText(t, type, SRS_QUESTIONS),
      maxScore: 40,
      getSeverity: getSRSSeverity,
      responseOptions: vasOptions(t),
      isInverted: true,
      isDASS21: false,
      isCORE10: false,
    };
  }
  // gad7 default
  return {
    name: info('name'),
    fullName: info('fullName'),
    description: info('description'),
    questions: withText(t, type, GAD7_QUESTIONS),
    maxScore: 21,
    getSeverity: getGAD7Severity,
    responseOptions: fourPointOptions(t),
    isInverted: false,
    isDASS21: false,
    isCORE10: false,
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useClinicalAssessments(clientId?: string) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation('assessments');
  const [assessments, setAssessments] = useState<ClinicalAssessment[]>([]);
  const [loading, setLoading] = useState(true);

  const targetUserId = clientId || user?.id;

  const fetchAssessments = useCallback(async () => {
    if (!targetUserId) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('clinical_assessments')
        .select('*')
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const parsed = (data || []).map(a => ({
        ...a,
        responses: Array.isArray(a.responses) ? a.responses : JSON.parse(a.responses as string),
      })) as ClinicalAssessment[];

      setAssessments(parsed);
    } catch (err: any) {
      console.error('Failed to fetch assessments:', err);
    } finally {
      setLoading(false);
    }
  }, [targetUserId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchAssessments();
  }, [fetchAssessments]);

  const submitAssessment = useCallback(async (
    type: AssessmentType,
    responses: number[]
  ) => {
    if (!user) throw new Error('Not authenticated');

    let totalScore: number;
    if (type === 'core10') {
      totalScore = getCORE10Score(responses);
    } else {
      totalScore = responses.reduce((sum, r) => sum + r, 0);
    }

    const info = getAssessmentInfo(t, type);
    const severity = info.getSeverity(totalScore);

    const { data, error } = await supabase
      .from('clinical_assessments')
      .insert({
        user_id: user.id,
        assessment_type: type,
        total_score: totalScore,
        severity,
        responses,
      })
      .select()
      .single();

    if (error) throw error;

    const newAssessment = {
      ...data,
      responses: Array.isArray(data.responses) ? data.responses : JSON.parse(data.responses as string),
    } as ClinicalAssessment;

    setAssessments(prev => [newAssessment, ...prev]);

    toast({
      title: t('toasts.assessmentCompletedTitle'),
      description: t('toasts.assessmentCompletedDescription', {
        name: info.name,
        score: totalScore,
        severity: getSeverityLabel(t, severity),
      }),
    });

    return newAssessment;
  }, [user, toast, t]);

  const getLatestAssessment = useCallback((type: AssessmentType) => {
    return assessments.find(a => a.assessment_type === type);
  }, [assessments]);

  const getAssessmentsByType = useCallback((type: AssessmentType) => {
    return assessments.filter(a => a.assessment_type === type);
  }, [assessments]);

  const isDueForAssessment = useCallback((type: AssessmentType, weeks: number = 2) => {
    const latest = getLatestAssessment(type);
    if (!latest) return true;
    const dueDate = subWeeks(new Date(), weeks);
    return isAfter(dueDate, new Date(latest.created_at));
  }, [getLatestAssessment]);

  const getScoreTrend = useCallback((type: AssessmentType) => {
    const typeAssessments = getAssessmentsByType(type);
    if (typeAssessments.length < 2) return null;

    const latest = typeAssessments[0];
    const previous = typeAssessments[1];
    const diff = latest.total_score - previous.total_score;

    return {
      current: latest.total_score,
      previous: previous.total_score,
      diff,
      trend: diff < 0 ? 'improving' : diff > 0 ? 'worsening' : 'stable',
    };
  }, [getAssessmentsByType]);

  const stats = useMemo(() => {
    const phq9Latest = getLatestAssessment('phq9');
    const gad7Latest = getLatestAssessment('gad7');
    const who5Latest = getLatestAssessment('who5');
    const phq9Trend = getScoreTrend('phq9');
    const gad7Trend = getScoreTrend('gad7');
    const who5Trend = getScoreTrend('who5');

    return {
      phq9: {
        latest: phq9Latest,
        trend: phq9Trend,
        isDue: isDueForAssessment('phq9'),
        count: getAssessmentsByType('phq9').length,
      },
      gad7: {
        latest: gad7Latest,
        trend: gad7Trend,
        isDue: isDueForAssessment('gad7'),
        count: getAssessmentsByType('gad7').length,
      },
      who5: {
        latest: who5Latest,
        trend: who5Trend,
        isDue: isDueForAssessment('who5'),
        count: getAssessmentsByType('who5').length,
      },
    };
  }, [getLatestAssessment, getScoreTrend, isDueForAssessment, getAssessmentsByType]);

  return {
    assessments,
    loading,
    submitAssessment,
    getLatestAssessment,
    getAssessmentsByType,
    isDueForAssessment,
    getScoreTrend,
    stats,
    refetch: fetchAssessments,
  };
}
