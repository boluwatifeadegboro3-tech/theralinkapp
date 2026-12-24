import { useSay } from '@/i18n/plain';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useTranslation } from 'react-i18next';
import {
  THERAPIST_QUESTIONS,
  CLIENT_QUESTIONS,
  THERAPIST_INTENTS,
} from '@/config/questionnaireConfig';

interface QuestionnaireResponses {
  intentReasons: string[];
  supportGoals: string[];
  supportPreference: string;
  additionalContext: string;
  customResponses: Record<string, string>;
}

interface PreSignupQuestionnaireProps {
  onComplete: (responses: QuestionnaireResponses, isTherapistIntent: boolean) => void;
  onGetHelp?: () => void;
}

export function PreSignupQuestionnaire({ onComplete }: PreSignupQuestionnaireProps) {
  const say = useSay();
  const { t } = useTranslation('common');
  const [currentStep, setCurrentStep] = useState(0);
  const [showCustomInput, setShowCustomInput] = useState<Record<string, boolean>>({});
  const [responses, setResponses] = useState<QuestionnaireResponses>({
    intentReasons: [],
    supportGoals: [],
    supportPreference: '',
    additionalContext: '',
    customResponses: {},
  });
  const { track } = useAnalytics();

  const selectedIntent = Array.isArray(responses.intentReasons)
    ? responses.intentReasons[0]
    : responses.intentReasons;

  const isTherapistIntent = selectedIntent
    ? THERAPIST_INTENTS.includes(selectedIntent as string)
    : false;

  const QUESTIONS = currentStep === 0
    ? CLIENT_QUESTIONS
    : isTherapistIntent
      ? THERAPIST_QUESTIONS
      : CLIENT_QUESTIONS;

  const currentQuestion = QUESTIONS[currentStep];
  const isLastQuestion = currentStep === QUESTIONS.length - 1;
  const progress = ((currentStep + 1) / QUESTIONS.length) * 100;

  useEffect(() => {
    track({ eventName: 'questionnaire_started', eventData: { total_questions: QUESTIONS.length } });
  }, []);

  const getResponseKey = (id: string): keyof QuestionnaireResponses => {
    const map: Record<string, keyof QuestionnaireResponses> = {
      intent: 'intentReasons',
      goals: 'supportGoals',
      preference: 'supportPreference',
      context: 'additionalContext',
    };
    return map[id];
  };

  const handleOptionToggle = (value: string) => {
    const key = getResponseKey(currentQuestion.id);
    if (currentQuestion.multiSelect) {
      const current = responses[key] as string[];
      const updated = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      setResponses({ ...responses, [key]: updated });
    } else {
      setResponses({ ...responses, [key]: value });
    }
  };

  const handleTextChange = (value: string) => {
    setResponses({ ...responses, additionalContext: value.slice(0, 300) });
  };

  const handleCustomTextChange = (questionId: string, value: string) => {
    const sanitized = value.trim().slice(0, 150);
    setResponses({
      ...responses,
      customResponses: { ...responses.customResponses, [questionId]: sanitized },
    });
  };

  const toggleCustomInput = (questionId: string) => {
    setShowCustomInput({ ...showCustomInput, [questionId]: !showCustomInput[questionId] });
  };

  const handleNext = () => {
    track({
      eventName: 'questionnaire_question_answered',
      eventData: { question_index: currentStep, question_id: currentQuestion.id },
    });
    if (isLastQuestion) {
      track({ eventName: 'questionnaire_completed', eventData: { total_questions: QUESTIONS.length } });
      onComplete(responses, isTherapistIntent);
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const handleSkip = () => {
    track({ eventName: 'questionnaire_question_skipped', eventData: { question_index: currentStep, question_id: currentQuestion.id } });
    handleNext();
  };

  const getCurrentValue = () => {
    const key = getResponseKey(currentQuestion.id);
    return responses[key];
  };

  const isOptionSelected = (value: string) => {
    const current = getCurrentValue();
    if (Array.isArray(current)) return current.includes(value);
    return current === value;
  };

  const canProceed = () => {
    if (currentQuestion.isOpenText) return true;
    if (showCustomInput[currentQuestion.id] && (responses.customResponses[currentQuestion.id] || '').trim().length > 0) return true;
    const current = getCurrentValue();
    if (Array.isArray(current)) return current.length > 0;
    return current !== '';
  };

  const continueLabel = isLastQuestion
    ? isTherapistIntent
      ? t('questionnaire.applyAsTherapist')
      : t('questionnaire.continueToSignUp')
    : t('questionnaire.continue');

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="p-6 flex items-center justify-between">
        <div className="flex-1 flex justify-center">
          <TheralinkLogo size="xl" />
        </div>
        <Button variant="ghost" size="sm" onClick={handleSkip} className="text-muted-foreground absolute right-4">
          <SkipForward className="h-4 w-4 mr-1" />
          {t('questionnaire.skip')}
        </Button>
      </div>

      {/* Progress bar */}
      <div className="px-4 pb-4">
        <div className="h-1 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          {t('questionnaire.stepOf', { current: currentStep + 1, total: QUESTIONS.length })}
        </p>
      </div>

      {/* Therapist notice after Q1 */}
      <AnimatePresence>
        {currentStep > 0 && isTherapistIntent && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-4 mb-2 px-4 py-2 rounded-lg bg-primary/10 border border-primary/20 text-center"
          >
            <p className="text-xs text-primary font-medium">
              {t('questionnaire.professionalPath')}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Question content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 pb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md space-y-6"
          >
            <h2 className="text-xl md:text-2xl font-semibold text-foreground text-center">
              {say(currentQuestion.question)}
            </h2>

            {currentQuestion.isOpenText ? (
              <div className="space-y-3">
                <Textarea
                  value={responses.additionalContext}
                  onChange={(e) => handleTextChange(e.target.value)}
                  placeholder={say(currentQuestion.placeholder ?? '')}
                  className="min-h-[120px] resize-none"
                />
                <p className="text-xs text-muted-foreground text-right">
                  {t('questionnaire.charCount', { current: responses.additionalContext.length, max: 300 })}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {currentQuestion.options?.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleOptionToggle(option.value)}
                    className={`w-full p-4 min-h-[56px] rounded-xl text-left transition-all active:scale-[0.98] ${
                      isOptionSelected(option.value)
                        ? 'bg-primary/10 border-2 border-primary text-foreground'
                        : 'bg-card border-2 border-border hover:border-primary/50 text-foreground'
                    }`}
                  >
                    <span className="text-sm md:text-base">{say(option.label)}</span>
                  </button>
                ))}

                {/* Something else option */}
                <button
                  onClick={() => toggleCustomInput(currentQuestion.id)}
                  className={`w-full p-4 min-h-[56px] rounded-xl text-left transition-all active:scale-[0.98] border-2 border-dashed ${
                    showCustomInput[currentQuestion.id]
                      ? 'border-primary bg-primary/5 text-foreground'
                      : 'border-border hover:border-primary/50 text-muted-foreground'
                  }`}
                >
                  <span className="text-sm md:text-base">{t('questionnaire.somethingElse')}</span>
                </button>

                {showCustomInput[currentQuestion.id] && (
                  <div className="space-y-2 pt-1">
                    <Textarea
                      value={responses.customResponses[currentQuestion.id] || ''}
                      onChange={(e) => handleCustomTextChange(currentQuestion.id, e.target.value)}
                      placeholder={t('questionnaire.tellUsMore')}
                      className="min-h-[80px] resize-none"
                    />
                    <p className="text-xs text-muted-foreground text-right">
                      {t('questionnaire.charCount', { current: (responses.customResponses[currentQuestion.id] || '').length, max: 150 })}
                    </p>
                  </div>
                )}
              </div>
            )}

            {currentQuestion.multiSelect && (
              <p className="text-xs text-muted-foreground text-center">{t('questionnaire.selectAllThatApply')}</p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="p-6 border-t border-border bg-card/50 backdrop-blur-sm space-y-4">
        <div className="max-w-md mx-auto flex gap-6">
          {currentStep > 0 && (
            <Button
              variant="outline"
              onClick={handleBack}
              aria-label={t('questionnaire.previousStep')}
              className="shrink-0 px-5"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <Button
            variant="hero"
            onClick={handleNext}
            className="flex-1"
            disabled={!canProceed() && !currentQuestion.isOpenText}
          >
            {continueLabel}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
