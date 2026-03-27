import { useState, useEffect, useCallback, useMemo } from 'react';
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
  text: string;
  reverseScored?: boolean; // for CORE-10 well-being items
}

// PHQ-9 Questions (Patient Health Questionnaire-9)
export const PHQ9_QUESTIONS: AssessmentQuestion[] = [
  { id: 1, text: "Little interest or pleasure in doing things" },
  { id: 2, text: "Feeling down, depressed, or hopeless" },
  { id: 3, text: "Trouble falling or staying asleep, or sleeping too much" },
  { id: 4, text: "Feeling tired or having little energy" },
  { id: 5, text: "Poor appetite or overeating" },
  { id: 6, text: "Feeling bad about yourself — or that you are a failure or have let yourself or your family down" },
  { id: 7, text: "Trouble concentrating on things, such as reading the newspaper or watching television" },
  { id: 8, text: "Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual" },
  { id: 9, text: "Thoughts that you would be better off dead or of hurting yourself in some way" },
];

// GAD-7 Questions (Generalized Anxiety Disorder-7)
export const GAD7_QUESTIONS: AssessmentQuestion[] = [
  { id: 1, text: "Feeling nervous, anxious, or on edge" },
  { id: 2, text: "Not being able to stop or control worrying" },
  { id: 3, text: "Worrying too much about different things" },
  { id: 4, text: "Trouble relaxing" },
  { id: 5, text: "Being so restless that it's hard to sit still" },
  { id: 6, text: "Becoming easily annoyed or irritable" },
  { id: 7, text: "Feeling afraid as if something awful might happen" },
];

// WHO-5 Questions (WHO Well-Being Index)
export const WHO5_QUESTIONS: AssessmentQuestion[] = [
  { id: 1, text: "I have felt cheerful and in good spirits" },
  { id: 2, text: "I have felt calm and relaxed" },
  { id: 3, text: "I have felt active and vigorous" },
  { id: 4, text: "I woke up feeling fresh and rested" },
  { id: 5, text: "My daily life has been filled with things that interest me" },
];

// DASS-21 Questions (Depression Anxiety Stress Scales — 21 items)
// Items 1,3,5,10,13,16,17 → Depression subscale (0-indexed: 0,2,4,9,12,15,16)
// Items 2,4,7,9,15,19,20 → Anxiety subscale (0-indexed: 1,3,6,8,14,18,19)
// Items 6,8,11,12,14,18,21 → Stress subscale (0-indexed: 5,7,10,11,13,17,20)
export const DASS21_QUESTIONS: AssessmentQuestion[] = [
  { id: 1,  text: "I found it hard to wind down" },
  { id: 2,  text: "I was aware of dryness of my mouth" },
  { id: 3,  text: "I couldn't seem to experience any positive feeling at all" },
  { id: 4,  text: "I experienced breathing difficulty (e.g., excessively rapid breathing, breathlessness in the absence of physical exertion)" },
  { id: 5,  text: "I found it difficult to work up the initiative to do things" },
  { id: 6,  text: "I tended to over-react to situations" },
  { id: 7,  text: "I experienced trembling (e.g., in the hands)" },
  { id: 8,  text: "I felt that I was using a lot of nervous energy" },
  { id: 9,  text: "I was worried about situations in which I might panic and make a fool of myself" },
  { id: 10, text: "I felt that I had nothing to look forward to" },
  { id: 11, text: "I found myself getting agitated" },
  { id: 12, text: "I found it difficult to relax" },
  { id: 13, text: "I felt down-hearted and blue" },
  { id: 14, text: "I was intolerant of anything that kept me from getting on with what I was doing" },
  { id: 15, text: "I felt I was close to panic" },
  { id: 16, text: "I was unable to become enthusiastic about anything" },
  { id: 17, text: "I felt I wasn't worth much as a person" },
  { id: 18, text: "I felt that I was rather touchy" },
  { id: 19, text: "I was aware of the action of my heart in the absence of physical exertion (e.g., sense of heart rate increase, heart missing a beat)" },
  { id: 20, text: "I felt scared without any good reason" },
  { id: 21, text: "I felt that life was meaningless" },
];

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
  { id: 1,  text: "I have felt OK about myself", reverseScored: true },
  { id: 2,  text: "I have felt unable to stop sad feelings" },
  { id: 3,  text: "I have been troubled by physical aches and pains" },
  { id: 4,  text: "I have felt frightened or full of dread" },
  { id: 5,  text: "I have felt able to cope when things go wrong", reverseScored: true },
  { id: 6,  text: "I have been troubled by unwanted thoughts, feelings or memories" },
  { id: 7,  text: "I have felt not wanted by anyone" },
  { id: 8,  text: "I have had thoughts of hurting myself" },
  { id: 9,  text: "I have felt like screaming or crying" },
  { id: 10, text: "I have felt like things are hopeless" },
];

export const RESPONSE_OPTIONS = [
  { value: 0, label: "Not at all" },
  { value: 1, label: "Several days" },
  { value: 2, label: "More than half the days" },
  { value: 3, label: "Nearly every day" },
];

// WHO-5 uses a 0–5 scale
export const WHO5_RESPONSE_OPTIONS = [
  { value: 0, label: "At no time" },
  { value: 1, label: "Some of the time" },
  { value: 2, label: "Less than half the time" },
  { value: 3, label: "More than half the time" },
  { value: 4, label: "Most of the time" },
  { value: 5, label: "All of the time" },
];

// DASS-21 uses a 0–3 frequency scale
export const DASS21_RESPONSE_OPTIONS = [
  { value: 0, label: "Did not apply to me at all" },
  { value: 1, label: "Applied to me to some degree, or some of the time" },
  { value: 2, label: "Applied to me to a considerable degree, or a good part of the time" },
  { value: 3, label: "Applied to me very much, or most of the time" },
];

// CORE-10 uses a 0–4 frequency scale
export const CORE10_RESPONSE_OPTIONS = [
  { value: 0, label: "Not at all" },
  { value: 1, label: "Only occasionally" },
  { value: 2, label: "Sometimes" },
  { value: 3, label: "Often" },
  { value: 4, label: "Most or all of the time" },
];

// ORS Questions (Outcome Rating Scale — 4 visual analog items, 0–10)
export const ORS_QUESTIONS: AssessmentQuestion[] = [
  { id: 1, text: "Individually — Personal well-being" },
  { id: 2, text: "Interpersonally — How well things are going in close relationships" },
  { id: 3, text: "Socially — Satisfaction with work, school, friendships" },
  { id: 4, text: "Overall — General sense of well-being" },
];

// SRS Questions (Session Rating Scale — 4 visual analog items, 0–10)
export const SRS_QUESTIONS: AssessmentQuestion[] = [
  { id: 1, text: "Relationship — I felt heard, understood, and respected" },
  { id: 2, text: "Goals and Topics — We worked on and talked about what I wanted" },
  { id: 3, text: "Approach or Method — The therapist's approach is a good fit for me" },
  { id: 4, text: "Overall — Overall, today's session was right for me" },
];

// ORS/SRS use a 0–10 visual analog scale
export const VAS_RESPONSE_OPTIONS = Array.from({ length: 11 }, (_, i) => ({
  value: i,
  label: i === 0 ? 'Not at all' : i === 10 ? 'Very much' : String(i),
}));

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

// DASS-21 — based on combined total (for overall severity label)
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

export function getSeverityLabel(severity: SeverityLevel, isWho5 = false): string {
  if (isWho5) {
    const labels: Record<SeverityLevel, string> = {
      minimal: 'Good',
      mild: 'Moderate',
      moderate: 'Low',
      moderately_severe: 'Low',
      severe: 'Very Low',
    };
    return labels[severity];
  }
  const labels: Record<SeverityLevel, string> = {
    minimal: 'Minimal',
    mild: 'Mild',
    moderate: 'Moderate',
    moderately_severe: 'Moderately Severe',
    severe: 'Severe',
  };
  return labels[severity];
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

export function getAssessmentInfo(type: AssessmentType) {
  if (type === 'phq9') {
    return {
      name: 'PHQ-9',
      fullName: 'Patient Health Questionnaire-9',
      description: 'A validated screening tool for depression severity',
      questions: PHQ9_QUESTIONS,
      maxScore: 27,
      getSeverity: getPHQ9Severity,
      responseOptions: RESPONSE_OPTIONS,
      isInverted: false,
      isDASS21: false,
      isCORE10: false,
    };
  }
  if (type === 'who5') {
    return {
      name: 'WHO-5',
      fullName: 'WHO Well-Being Index',
      description: 'A validated measure of positive psychological well-being',
      questions: WHO5_QUESTIONS,
      maxScore: 25,
      getSeverity: getWHO5Severity,
      responseOptions: WHO5_RESPONSE_OPTIONS,
      isInverted: true,
      isDASS21: false,
      isCORE10: false,
    };
  }
  if (type === 'dass21') {
    return {
      name: 'DASS-21',
      fullName: 'Depression Anxiety Stress Scales (21-item)',
      description: 'Measures depression, anxiety, and stress across three validated subscales',
      questions: DASS21_QUESTIONS,
      maxScore: 63,
      getSeverity: getDASS21Severity,
      responseOptions: DASS21_RESPONSE_OPTIONS,
      isInverted: false,
      isDASS21: true,
      isCORE10: false,
    };
  }
  if (type === 'core10') {
    return {
      name: 'CORE-10',
      fullName: 'Clinical Outcomes in Routine Evaluation (10-item)',
      description: 'A BACP-aligned measure of general psychological distress, widely used in UK therapy',
      questions: CORE10_QUESTIONS,
      maxScore: 40,
      getSeverity: getCORE10Severity,
      responseOptions: CORE10_RESPONSE_OPTIONS,
      isInverted: false,
      isDASS21: false,
      isCORE10: true,
    };
  }
  if (type === 'ors') {
    return {
      name: 'ORS',
      fullName: 'Outcome Rating Scale',
      description: 'A brief 4-item visual analog measure of client functioning — designed for the start of each session',
      questions: ORS_QUESTIONS,
      maxScore: 40,
      getSeverity: getORSSeverity,
      responseOptions: VAS_RESPONSE_OPTIONS,
      isInverted: true,
      isDASS21: false,
      isCORE10: false,
    };
  }
  if (type === 'srs') {
    return {
      name: 'SRS',
      fullName: 'Session Rating Scale',
      description: 'A brief 4-item visual analog measure of therapeutic alliance — designed for the end of each session',
      questions: SRS_QUESTIONS,
      maxScore: 40,
      getSeverity: getSRSSeverity,
      responseOptions: VAS_RESPONSE_OPTIONS,
      isInverted: true,
      isDASS21: false,
      isCORE10: false,
    };
  }
  // gad7 default
  return {
    name: 'GAD-7',
    fullName: 'Generalized Anxiety Disorder-7',
    description: 'A validated screening tool for anxiety severity',
    questions: GAD7_QUESTIONS,
    maxScore: 21,
    getSeverity: getGAD7Severity,
    responseOptions: RESPONSE_OPTIONS,
    isInverted: false,
    isDASS21: false,
    isCORE10: false,
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useClinicalAssessments(clientId?: string) {
  const { user } = useAuth();
  const { toast } = useToast();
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

    const info = getAssessmentInfo(type);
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
      title: 'Assessment completed',
      description: `Your ${info.name} score is ${totalScore} (${getSeverityLabel(severity)})`,
    });

    return newAssessment;
  }, [user, toast]);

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
