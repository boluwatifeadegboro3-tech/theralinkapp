import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  AssessmentType,
  getAssessmentInfo,
  useClinicalAssessments, isSelfHarmQuestion } from '@/hooks/useClinicalAssessments';
import { toast } from '@/hooks/use-toast';
import { CrisisSupportLink } from '@/components/shared/CrisisSupportLink';

interface AssessmentQuestionnaireProps {
  type: AssessmentType;
  onComplete: () => void;
  onCancel: () => void;
}

export function AssessmentQuestionnaire({ type, onComplete, onCancel }: AssessmentQuestionnaireProps) {
  const { t } = useTranslation(['assessments', 'common']);
  const info = getAssessmentInfo(t, type);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<(number | null)[]>(
    new Array(info.questions.length).fill(null)
  );
  const [submitting, setSubmitting] = useState(false);
  const { submitAssessment } = useClinicalAssessments();

  // Use appropriate response options based on assessment type
  const responseOptions = info.responseOptions;
  const isWho5 = type === 'who5';

  const progress = ((currentQuestion + 1) / info.questions.length) * 100;
  const currentResponse = responses[currentQuestion];
  const canProceed = currentResponse !== null;
  const isLastQuestion = currentQuestion === info.questions.length - 1;
  const allAnswered = responses.every(r => r !== null);

  const handleResponse = (value: string) => {
    const newResponses = [...responses];
    newResponses[currentQuestion] = parseInt(value);
    setResponses(newResponses);
  };

  const handleNext = () => {
    if (isLastQuestion) {
      handleSubmit();
    } else {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!allAnswered) return;

    setSubmitting(true);
    try {
      await submitAssessment(type, responses as number[]);
      onComplete();
    } catch (err: any) {
      console.error('Failed to submit assessment:', err);
      toast({
        title: t('questionnaire.saveErrorTitle'),
        description: err?.message || t('questionnaire.saveErrorDescription'),
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const question = info.questions[currentQuestion];

  // Check for critical question (self-harm)
  const isCriticalQuestion = isSelfHarmQuestion(type, currentQuestion);

  // Intro text varies by assessment type
  const introText = isWho5
    ? t('questionnaire.introWho5')
    : type === 'dass21'
    ? t('questionnaire.introDass21')
    : type === 'core10'
    ? t('questionnaire.introCore10')
    : t('questionnaire.introDefault');

  return (
    <div className="max-w-xl mx-auto">
      <div>
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t('questionnaire.eyebrow')}</p>
              <h2 className="mt-2 font-display text-[30px] leading-tight text-forest">{info.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{info.fullName}</p>
            </div>
            {responses.some((r) => r !== null) ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm">
                    {t('common:actions.cancel')}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t('questionnaire.cancelConfirmTitle')}</AlertDialogTitle>
                    <AlertDialogDescription>{t('questionnaire.cancelConfirmDescription')}</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t('questionnaire.cancelConfirmKeepGoing')}</AlertDialogCancel>
                    <AlertDialogAction onClick={onCancel}>{t('questionnaire.cancelConfirmDiscard')}</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <Button variant="ghost" size="sm" onClick={onCancel}>
                {t('common:actions.cancel')}
              </Button>
            )}
          </div>
          <p className="text-[15px] text-foreground mt-6">
            {t('questions.questionOf', { current: currentQuestion + 1, total: info.questions.length })}
          </p>
          <Progress value={progress} className="mt-3 h-2.5 bg-muted [&>div]:bg-forest" />
        </div>

        <div className="mt-8 space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="space-y-6">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {introText}
                  </p>
                  <h3 className="font-display text-[24px] leading-snug text-foreground">{question.text}</h3>
                </div>

                {isCriticalQuestion && (
                  <div className="flex items-start gap-3 p-4 bg-rust/[0.07] rounded-2xl border border-rust/25">
                    <AlertTriangle className="h-5 w-5 text-rust mt-0.5 shrink-0" />
                    <div className="text-sm">
                      <p className="font-medium text-foreground">
                        {t('questionnaire.importantQuestion')}
                      </p>
                      <p className="text-foreground/80 mt-1">
                        {t('questionnaire.selfHarmNotice')}
                      </p>
                      <CrisisSupportLink className="mt-2" />
                    </div>
                  </div>
                )}

                <RadioGroup
                  value={currentResponse?.toString() || ''}
                  onValueChange={handleResponse}
                  className="space-y-3"
                >
                  {responseOptions.map(option => (
                    <div
                      key={option.value}
                      className={`flex items-center space-x-3 px-6 py-4 rounded-full border transition-colors cursor-pointer ${
                        currentResponse === option.value
                          ? 'bg-sage-pale border-forest'
                          : 'bg-muted/50 border-border/70 hover:border-forest/40'
                      }`}
                      onClick={() => handleResponse(option.value.toString())}
                    >
                      <RadioGroupItem
                        value={option.value.toString()}
                        id={`option-${option.value}`}
                      />
                      <Label
                        htmlFor={`option-${option.value}`}
                        className="flex-1 cursor-pointer font-display text-[18px] font-normal"
                      >
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="grid grid-cols-2 gap-3 pt-4">
            <Button
              variant="outline"
              className="h-12 rounded-full"
              onClick={handleBack}
              disabled={currentQuestion === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              {t('common:actions.back')}
            </Button>

            <Button
              className="h-12 rounded-full"
              onClick={handleNext}
              disabled={!canProceed || submitting}
            >
              {submitting ? (
                t('questionnaire.submitting')
              ) : isLastQuestion ? (
                t('questionnaire.completeAssessment')
              ) : (
                <>
                  {t('questions.next')}
                  <ChevronRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
