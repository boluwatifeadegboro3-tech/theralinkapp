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
  useClinicalAssessments
} from '@/hooks/useClinicalAssessments';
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

  // Check for critical question (PHQ-9 Q9 - self-harm)
  const isCriticalQuestion = type === 'phq9' && currentQuestion === 8;

  // Intro text varies by assessment type
  const introText = isWho5
    ? t('questionnaire.introWho5')
    : type === 'dass21'
    ? t('questionnaire.introDass21')
    : type === 'core10'
    ? t('questionnaire.introCore10')
    : t('questionnaire.introDefault');

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{info.name}</CardTitle>
              <CardDescription>{info.fullName}</CardDescription>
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
          <Progress value={progress} className="mt-4" />
          <p className="text-sm text-muted-foreground mt-2">
            {t('questions.questionOf', { current: currentQuestion + 1, total: info.questions.length })}
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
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
                  <h3 className="text-lg font-medium">{question.text}</h3>
                </div>

                {isCriticalQuestion && (
                  <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
                    <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm">
                      <p className="font-medium text-amber-800 dark:text-amber-200">
                        {t('questionnaire.importantQuestion')}
                      </p>
                      <p className="text-amber-700 dark:text-amber-300 mt-1">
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
                      className={`flex items-center space-x-3 p-4 rounded-lg border transition-colors cursor-pointer ${
                        currentResponse === option.value
                          ? 'bg-primary/10 border-primary'
                          : 'hover:bg-muted/50'
                      }`}
                      onClick={() => handleResponse(option.value.toString())}
                    >
                      <RadioGroupItem
                        value={option.value.toString()}
                        id={`option-${option.value}`}
                      />
                      <Label
                        htmlFor={`option-${option.value}`}
                        className="flex-1 cursor-pointer font-normal"
                      >
                        {option.label}
                      </Label>
                      <span className="text-sm text-muted-foreground">
                        {t('questionnaire.point', { count: option.value })}
                      </span>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentQuestion === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              {t('common:actions.back')}
            </Button>

            <Button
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
        </CardContent>
      </Card>
    </div>
  );
}
