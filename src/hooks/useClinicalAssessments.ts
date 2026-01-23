import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { subWeeks, isAfter } from 'date-fns';

export type AssessmentType = 'phq9' | 'gad7' | 'who5';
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

export const RESPONSE_OPTIONS = [
  { value: 0, label: "Not at all" },
  { value: 1, label: "Several days" },
  { value: 2, label: "More than half the days" },
  { value: 3, label: "Nearly every day" },
];

// WHO-5 uses a 0-5 scale (different from PHQ-9/GAD-7)
export const WHO5_RESPONSE_OPTIONS = [
  { value: 0, label: "At no time" },
  { value: 1, label: "Some of the time" },
  { value: 2, label: "Less than half the time" },
  { value: 3, label: "More than half the time" },
  { value: 4, label: "Most of the time" },
  { value: 5, label: "All of the time" },
];

// PHQ-9 Severity Thresholds
export function getPHQ9Severity(score: number): SeverityLevel {
  if (score <= 4) return 'minimal';
  if (score <= 9) return 'mild';
  if (score <= 14) return 'moderate';
  if (score <= 19) return 'moderately_severe';
  return 'severe';
}

// GAD-7 Severity Thresholds
export function getGAD7Severity(score: number): SeverityLevel {
  if (score <= 4) return 'minimal';
  if (score <= 9) return 'mild';
  if (score <= 14) return 'moderate';
  return 'severe';
}

// WHO-5 Severity Thresholds (inverted - higher is better)
// Raw score 0-25, percentage = raw * 4 (0-100%)
// Higher scores = better well-being
export function getWHO5Severity(score: number): SeverityLevel {
  const percentage = score * 4;
  if (percentage >= 51) return 'minimal'; // Good well-being
  if (percentage >= 29) return 'mild';    // Moderate well-being
  return 'moderate'; // Low well-being - consider depression screening
}

// Get percentage score for WHO-5 (0-100)
export function getWHO5Percentage(score: number): number {
  return score * 4;
}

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
    // Inverted colors for WHO-5 (good = green, low = red)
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
    // Inverted colors for WHO-5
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
      isInverted: true, // Higher score = better
    };
  }
  return {
    name: 'GAD-7',
    fullName: 'Generalized Anxiety Disorder-7',
    description: 'A validated screening tool for anxiety severity',
    questions: GAD7_QUESTIONS,
    maxScore: 21,
    getSeverity: getGAD7Severity,
    responseOptions: RESPONSE_OPTIONS,
    isInverted: false,
  };
}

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
      
      // Parse responses from JSONB to array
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

    const totalScore = responses.reduce((sum, r) => sum + r, 0);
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

  // Memoized stats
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
