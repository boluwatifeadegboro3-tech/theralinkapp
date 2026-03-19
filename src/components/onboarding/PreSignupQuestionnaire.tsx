import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, SkipForward, Shield, AlertTriangle, PhoneCall } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useAnalytics } from '@/hooks/useAnalytics';
import { QUESTIONNAIRE_QUESTIONS, SIGNUP_CRISIS_KEYWORDS } from '@/config/questionnaireConfig';

interface QuestionnaireResponses {
  intentReasons: string[];
  supportGoals: string[];
  supportPreference: string;
  additionalContext: string;
  customResponses: Record<string, string>;
}

interface PreSignupQuestionnaireProps {
  onComplete: (responses: QuestionnaireResponses) => void;
  onGetHelp: () => void;
}

/** Returns true if the text matches any crisis keyword */
function hasCrisisContent(text: string): boolean {
  const lower = text.toLowerCase();
  return SIGNUP_CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

export function PreSignupQuestionnaire({ onComplete, onGetHelp }: PreSignupQuestionnaireProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [showCustomInput, setShowCustomInput] = useState<Record<string, boolean>>({});
  const [showCrisisBanner, setShowCrisisBanner] = useState(false);
  const [responses, setResponses] = useState<QuestionnaireResponses>({
    intentReasons: [],
    supportGoals: [],
    supportPreference: '',
    additionalContext: '',
    customResponses: {},
  });
  const { track } = useAnalytics();

  const QUESTIONS = QUESTIONNAIRE_QUESTIONS;
  const currentQuestion = QUESTIONS[currentStep];
  const isLastQuestion = currentStep === QUESTIONS.length - 1;
  const progress = ((currentStep + 1) / QUESTIONS.length) * 100;

  // Track questionnaire started on mount
  useEffect(() => {
    track({ eventName: 'questionnaire_started', eventData: { total_questions: QUESTIONS.length } });
  }, []);

  // Re-evaluate crisis banner whenever intent selections change
  useEffect(() => {
    if (currentStep === 0) {
      const hasCrisisOption = (responses.intentReasons || []).some((val) => {
        const opt = QUESTIONS[0].options?.find((o) => o.value === val);
        return opt?.isCrisisSignal === true;
      });
      const hasCrisisText = hasCrisisContent(responses.customResponses['intent'] || '');
      setShowCrisisBanner(hasCrisisOption || hasCrisisText);
    }
  }, [responses.intentReasons, responses.customResponses, currentStep]);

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
      onComplete(responses);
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

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TheralinkLogo size="sm" />
          <span className="text-lg font-semibold text-foreground">Tell us about yourself</span>
        </div>
        <Button variant="ghost" size="sm" onClick={handleSkip} className="text-muted-foreground">
          <SkipForward className="h-4 w-4 mr-1" />
          Skip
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
          {currentStep + 1} of {QUESTIONS.length}
        </p>
      </div>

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
              {currentQuestion.question}
            </h2>

            {currentQuestion.isOpenText ? (
              <div className="space-y-3">
                <Textarea
                  value={responses.additionalContext}
                  onChange={(e) => handleTextChange(e.target.value)}
                  placeholder={currentQuestion.placeholder}
                  className="min-h-[120px] resize-none"
                />
                <p className="text-xs text-muted-foreground text-right">
                  {responses.additionalContext.length}/300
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
                    <span className="text-sm md:text-base">{option.label}</span>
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
                  <span className="text-sm md:text-base">Something else...</span>
                </button>

                {showCustomInput[currentQuestion.id] && (
                  <div className="space-y-2 pt-1">
                    <Textarea
                      value={responses.customResponses[currentQuestion.id] || ''}
                      onChange={(e) => handleCustomTextChange(currentQuestion.id, e.target.value)}
                      placeholder="Tell us more..."
                      className="min-h-[80px] resize-none"
                    />
                    <p className="text-xs text-muted-foreground text-right">
                      {(responses.customResponses[currentQuestion.id] || '').length}/150
                    </p>
                  </div>
                )}
              </div>
            )}

            {currentQuestion.multiSelect && (
              <p className="text-xs text-muted-foreground text-center">Select all that apply</p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="p-6 border-t border-border bg-card/50 backdrop-blur-sm space-y-4">
        {/* Crisis banner — shown when high-risk signal detected on Q1 */}
        <AnimatePresence>
          {currentStep === 0 && showCrisisBanner && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="max-w-md mx-auto p-4 bg-destructive/10 border border-destructive/50 rounded-xl"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-destructive mb-1">
                    It sounds like you may need immediate support
                  </p>
                  <p className="text-xs text-destructive/80 mb-3">
                    TheraLink is not designed for crisis situations. If you're feeling unsafe or out of control, please reach out for professional help right now.
                  </p>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={onGetHelp}
                    className="gap-2"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    Get Help Now
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="max-w-md mx-auto flex gap-6">
          {currentStep > 0 && (
            <Button variant="outline" onClick={handleBack} className="flex-shrink-0 px-5">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <Button
            variant="hero"
            onClick={handleNext}
            className="flex-1"
            disabled={!canProceed() && !currentQuestion.isOpenText}
          >
            {isLastQuestion ? 'Continue to Sign Up' : 'Continue'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Persistent safety note — only on first question when crisis banner NOT shown */}
        {currentStep === 0 && !showCrisisBanner && (
          <div className="max-w-md mx-auto p-3 bg-muted/50 rounded-lg">
            <div className="flex items-start gap-2">
              <Shield className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">
                TheraLink isn't designed for crisis support. If you're feeling unsafe right now,{' '}
                <button onClick={onGetHelp} className="text-primary underline hover:no-underline">
                  get immediate help
                </button>
                .
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
