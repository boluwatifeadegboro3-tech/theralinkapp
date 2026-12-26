import { AlertCircle, CheckCircle, Info } from 'lucide-react';
import type { TFunction } from 'i18next';
import {
  getDASS21SubscoreSeverity,
  getDASS21Subscores,
  getSeverityLabel,
  reportsSelfHarm,
  type AssessmentType,
  type ClinicalAssessment,
} from '@/hooks/useClinicalAssessments';

/** The plain name of each check-up, how many minutes it takes. Names go through say(). */
export const CHECKUPS: Record<AssessmentType, { name: string; minutes: string }> = {
  phq9: { name: 'Low mood', minutes: '2–3' },
  gad7: { name: 'Anxiety', minutes: '2' },
  dass21: { name: 'Mood, anxiety and stress', minutes: '5' },
  who5: { name: 'Wellbeing check', minutes: '1' },
};

/**
 * How far a total must move before we call it a change. Answers drift a little
 * from day to day, and a smaller step should not read as better or worse. The
 * PHQ-9 and GAD-7 steps are the ones usually treated as a real change; the
 * other two are the same share of their range.
 */
const REAL_CHANGE: Record<AssessmentType, number> = { phq9: 5, gad7: 4, dass21: 11, who5: 4 };

export type CheckupChange = 'lighter' | 'same' | 'heavier';

/** Compared with the time before, or null when there is nothing to compare. */
export function checkupChange(now: ClinicalAssessment, before: ClinicalAssessment | undefined): CheckupChange | null {
  if (!before) return null;
  const type = now.assessment_type;
  // Every total rises as things get heavier, except the WHO-5.
  const heavier = (now.total_score - before.total_score) * (type === 'who5' ? -1 : 1);
  if (Math.abs(heavier) < REAL_CHANGE[type]) return 'same';
  return heavier > 0 ? 'heavier' : 'lighter';
}

/** The result of the same check-up taken just before this one. `all` is newest first. */
export function checkupBefore(all: ClinicalAssessment[], one: ClinicalAssessment): ClinicalAssessment | undefined {
  const same = all.filter((a) => a.assessment_type === one.assessment_type);
  return same[same.findIndex((a) => a.id === one.id) + 1];
}

/** What to do next, by result. The client and the therapist read the same advice. */
export function checkupAdvice(t: TFunction, assessment: ClinicalAssessment) {
  const recommendations = [];
  const type = assessment.assessment_type;
  // "Carry on as you are" must never sit under an answer about hurting yourself.
  if (reportsSelfHarm(type, assessment.responses)) return [{ icon: AlertCircle, text: t('recommendations.crisisLineNotice'), color: 'text-red-600' }];
  if (type === 'who5') {
    if (assessment.severity === 'minimal') {
      recommendations.push({ icon: CheckCircle, text: t('recommendations.who5Good'), color: 'text-green-600' });
    } else if (assessment.severity === 'mild') {
      recommendations.push({ icon: Info, text: t('recommendations.who5ModerateA'), color: 'text-yellow-600' });
      recommendations.push({ icon: Info, text: t('recommendations.who5ModerateB'), color: 'text-yellow-600' });
    } else {
      recommendations.push({ icon: AlertCircle, text: t('recommendations.who5LowA'), color: 'text-orange-600' });
      recommendations.push({ icon: Info, text: t('recommendations.who5LowB'), color: 'text-orange-600' });
    }
    return recommendations;
}
  if (type === 'dass21') {
    const s = getDASS21Subscores(assessment.responses);
    const depSev = getDASS21SubscoreSeverity('depression', s.depression);
    const anxSev = getDASS21SubscoreSeverity('anxiety', s.anxiety);
    const strSev = getDASS21SubscoreSeverity('stress', s.stress);
    if (['moderate', 'moderately_severe', 'severe'].includes(depSev)) {
      recommendations.push({ icon: AlertCircle, text: t('recommendations.dass21DepressionElevated', { severity: getSeverityLabel(t, depSev) }), color: 'text-orange-600' });
    }
    if (['moderate', 'moderately_severe', 'severe'].includes(anxSev)) {
      recommendations.push({ icon: AlertCircle, text: t('recommendations.dass21AnxietyElevated', { severity: getSeverityLabel(t, anxSev) }), color: 'text-orange-600' });
    }
    if (['moderate', 'moderately_severe', 'severe'].includes(strSev)) {
      recommendations.push({ icon: Info, text: t('recommendations.dass21StressElevated', { severity: getSeverityLabel(t, strSev) }), color: 'text-yellow-600' });
    }
    if (recommendations.length === 0) {
      recommendations.push({ icon: CheckCircle, text: t('recommendations.dass21AllNormal'), color: 'text-green-600' });
    }
    return recommendations;
}
  // PHQ-9 / GAD-7
  if (assessment.severity === 'minimal') {
    recommendations.push({ icon: CheckCircle, text: t('recommendations.phqGadMinimal'), color: 'text-green-600' });
  } else if (assessment.severity === 'mild') {
    recommendations.push({ icon: Info, text: t('recommendations.phqGadMildA'), color: 'text-yellow-600' });
    recommendations.push({ icon: Info, text: t('recommendations.phqGadMildB'), color: 'text-yellow-600' });
  } else if (assessment.severity === 'moderate') {
    recommendations.push({ icon: AlertCircle, text: t('recommendations.phqGadModerateA'), color: 'text-orange-600' });
    recommendations.push({ icon: Info, text: t('recommendations.phqGadModerateB'), color: 'text-orange-600' });
  } else {
    recommendations.push({ icon: AlertCircle, text: t('recommendations.phqGadSevereA'), color: 'text-red-600' });
    recommendations.push({ icon: AlertCircle, text: t('recommendations.crisisLineNotice'), color: 'text-red-600' });
  }
  return recommendations;
}
