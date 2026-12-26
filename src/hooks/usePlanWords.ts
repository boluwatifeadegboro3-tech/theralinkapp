import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useReading } from '@/hooks/useReading';
import { appLanguageOf } from '@/lib/languages';
import { fillPlanText, hourLabel, type PlanAnswers } from '@/lib/dailyPlan';
import type { DailyPlan } from '@/config/dailyPlans';

/** Reads the written plan's sentences in the person's language with their words put in. */
export function usePlanWords(plan: DailyPlan | undefined, answers: PlanAnswers | undefined) {
  const { read } = useReading();
  const { i18n } = useTranslation();
  const language = appLanguageOf(i18n.language);
  const fill = useCallback((text: string) => (plan
    ? fillPlanText(read(text), text, answers ?? {}, { situation: read(plan.defaults.situation), goal: read(plan.defaults.goal) }, hourLabel(answers?.time, i18n.language))
    : text), [plan, answers, read, i18n.language]);
  return { fill, read, language };
}
