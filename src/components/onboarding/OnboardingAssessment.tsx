import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Brain, Heart, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useClinicalAssessments, AssessmentType, getAssessmentInfo } from '@/hooks/useClinicalAssessments';

interface OnboardingAssessmentProps {
  onComplete: () => void;
  onBack: () => void;
  onSkip: () => void;
}

const ASSESSMENT_OPTIONS = [
  {
    type: 'phq9' as AssessmentType,
    name: 'Depression Screen (PHQ-9)',
    description: 'Quick check for low mood and energy',
    icon: Heart,
    color: 'text-rose-500',
    bgColor: 'bg-rose-50 dark:bg-rose-950/30',
  },
  {
    type: 'gad7' as AssessmentType,
    name: 'Anxiety Screen (GAD-7)',
    description: 'Quick check for worry and anxiety',
    icon: Brain,
    color: 'text-blue-500',
    bgColor: 'bg-blue-50 dark:bg-blue-950/30',
  },
  {
    type: 'who5' as AssessmentType,
    name: 'Well-Being Index (WHO-5)',
    description: 'Measure your overall well-being',
    icon: Sparkles,
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/30',
  },
];

export function OnboardingAssessment({ onComplete, onBack, onSkip }: OnboardingAssessmentProps) {
  const [selectedType, setSelectedType] = useState<AssessmentType | null>(null);
  const [currentStep, setCurrentStep] = useState<'select' | 'questionnaire' | 'done'>('select');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  
  const { submitAssessment } = useClinicalAssessments();

  const assessmentInfo = selectedType ? getAssessmentInfo(selectedType) : null;
  const currentQuestion = assessmentInfo?.questions[currentQuestionIndex];
  const progress = assessmentInfo 
    ? ((currentQuestionIndex + 1) / assessmentInfo.questions.length) * 100 
    : 0;

  const handleStartAssessment = (type: AssessmentType) => {
    setSelectedType(type);
    setCurrentStep('questionnaire');
    setCurrentQuestionIndex(0);
    setResponses([]);
  };

  const handleResponse = (value: string) => {
    const newResponses = [...responses];
    newResponses[currentQuestionIndex] = parseInt(value);
    setResponses(newResponses);
  };

  const handleNext = async () => {
    if (!assessmentInfo || !selectedType) return;

    if (currentQuestionIndex < assessmentInfo.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Submit assessment
      setSubmitting(true);
      try {
        await submitAssessment(selectedType, responses);
        setCurrentStep('done');
      } catch (error) {
        console.error('Error submitting assessment:', error);
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleQuestionBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    } else {
      setCurrentStep('select');
      setSelectedType(null);
    }
  };

  // Selection screen
  if (currentStep === 'select') {
    return (
      <Card className="animate-scale-in">
        <CardHeader>
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Heart className="h-6 w-6 text-primary" />
          </div>
          <CardTitle>Baseline Assessment</CardTitle>
          <CardDescription>
            A quick check-in helps us personalize your experience and track your progress over time.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Choose one assessment to start (you can take others later):
          </p>
          
          <div className="space-y-3">
            {ASSESSMENT_OPTIONS.map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.type}
                  onClick={() => handleStartAssessment(option.type)}
                  className={`w-full p-4 rounded-lg border-2 border-border hover:border-primary/50 transition-all text-left flex items-center gap-4 ${option.bgColor}`}
                >
                  <div className={`w-10 h-10 rounded-full bg-background flex items-center justify-center`}>
                    <Icon className={`h-5 w-5 ${option.color}`} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{option.name}</p>
                    <p className="text-sm text-muted-foreground">{option.description}</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                </button>
              );
            })}
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button variant="ghost" className="flex-1" onClick={onSkip}>
              Skip for now
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Questionnaire screen
  if (currentStep === 'questionnaire' && currentQuestion && assessmentInfo) {
    const isWHO5 = selectedType === 'who5';
    
    return (
      <Card className="animate-scale-in">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between mb-2">
            <CardTitle className="text-lg">{assessmentInfo.questions.length}-Question Check</CardTitle>
            <span className="text-sm text-muted-foreground">
              {currentQuestionIndex + 1} of {assessmentInfo.questions.length}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardHeader>
        <CardContent className="space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestionIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <p className="text-foreground font-medium mb-4">
                {currentQuestion.text}
              </p>

              <RadioGroup
                value={responses[currentQuestionIndex]?.toString() || ''}
                onValueChange={handleResponse}
                className="space-y-2"
              >
                {assessmentInfo.responseOptions.map((option) => (
                  <div
                    key={option.value}
                    className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors cursor-pointer ${
                      responses[currentQuestionIndex] === option.value
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <RadioGroupItem value={option.value.toString()} id={`option-${option.value}`} />
                    <Label htmlFor={`option-${option.value}`} className="flex-1 cursor-pointer">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </motion.div>
          </AnimatePresence>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={handleQuestionBack}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button
              variant="hero"
              className="flex-1"
              disabled={responses[currentQuestionIndex] === undefined || submitting}
              onClick={handleNext}
            >
              {submitting ? 'Saving...' : currentQuestionIndex === assessmentInfo.questions.length - 1 ? 'Complete' : 'Next'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Done screen
  if (currentStep === 'done') {
    return (
      <Card className="animate-scale-in">
        <CardHeader className="text-center">
          <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8 text-success" />
          </div>
          <CardTitle>Baseline Complete!</CardTitle>
          <CardDescription>
            Your responses have been saved. We'll use this to personalize your experience and track your progress over time.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-center text-muted-foreground">
            You can retake assessments anytime from your Dashboard to see how things change.
          </p>
          
          <div className="flex gap-3">
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button variant="hero" className="flex-1" onClick={onComplete}>
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
}
