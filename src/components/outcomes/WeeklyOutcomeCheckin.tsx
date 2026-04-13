import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useOutcomeTracking, METRIC_DEFINITIONS } from '@/hooks/useOutcomeTracking';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

interface WeeklyOutcomeCheckinProps {
  isOpen: boolean;
  onClose: () => void;
  trackType?: string;
}

export function WeeklyOutcomeCheckin({ 
  isOpen, 
  onClose,
  trackType = 'general'
}: WeeklyOutcomeCheckinProps) {
  const { submitCheckin, isSubmitting } = useOutcomeTracking();
  
  const metrics = METRIC_DEFINITIONS[trackType] || METRIC_DEFINITIONS.general;
  
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Record<string, { value: number; notes: string }>>(() => {
    const initial: Record<string, { value: number; notes: string }> = {};
    metrics.forEach(m => {
      initial[m.type] = { 
        value: Math.floor((m.max - m.min) / 2) + m.min, 
        notes: '' 
      };
    });
    return initial;
  });

  const currentMetric = metrics[step];
  const isLastStep = step === metrics.length - 1;

  const handleValueChange = (value: number[]) => {
    setValues(prev => ({
      ...prev,
      [currentMetric.type]: { ...prev[currentMetric.type], value: value[0] }
    }));
  };

  const handleNotesChange = (notes: string) => {
    setValues(prev => ({
      ...prev,
      [currentMetric.type]: { ...prev[currentMetric.type], notes }
    }));
  };

  const handleNext = () => {
    if (isLastStep) {
      submitCheckin(values, {
        onSuccess: () => onClose()
      });
    } else {
      setStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(prev => prev - 1);
    }
  };

  const handleClose = () => {
    setStep(0);
    onClose();
  };

  const { t } = useTranslation('dashboard');

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Weekly Progress Check-in</span>
            <span className="text-xs text-muted-foreground font-normal">
              {step + 1} of {metrics.length}
            </span>
          </DialogTitle>
        </DialogHeader>

        {/* Progress dots */}
        <div className="flex justify-center gap-1.5 py-2">
          {metrics.map((_, i) => (
            <div
              key={i}
              className={cn(
                "w-2 h-2 rounded-full transition-colors",
                i < step ? "bg-primary" : 
                i === step ? "bg-primary/50" : 
                "bg-muted"
              )}
            />
          ))}
        </div>

        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="space-y-6 py-4"
        >
          {/* Question */}
          <div className="text-center">
            <h3 className="text-lg font-medium mb-1">{currentMetric.label}</h3>
            <p className="text-sm text-muted-foreground">{currentMetric.question}</p>
          </div>

          {/* Value display */}
          <div className="text-center">
            <span className="text-4xl font-bold">
              {values[currentMetric.type].value}
            </span>
            {currentMetric.unit && (
              <span className="text-muted-foreground ml-1">
                {currentMetric.unit}
              </span>
            )}
          </div>

          {/* Slider */}
          <div className="px-4">
            <Slider
              value={[values[currentMetric.type].value]}
              min={currentMetric.min}
              max={currentMetric.max}
              step={1}
              onValueChange={handleValueChange}
              className="py-4"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{currentMetric.min}</span>
              <span>{currentMetric.max}</span>
            </div>
          </div>

          {/* Optional notes */}
          <div>
            <Textarea
              placeholder="Any notes? (optional)"
              value={values[currentMetric.type].notes}
              onChange={(e) => handleNotesChange(e.target.value)}
              className="resize-none text-sm"
              rows={2}
            />
          </div>
        </motion.div>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <Button
            variant="ghost"
            onClick={handleBack}
            disabled={step === 0}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>

          <Button onClick={handleNext} disabled={isSubmitting}>
            {isLastStep ? (
              <>
                <Check className="w-4 h-4 mr-1" />
                Complete
              </>
            ) : (
              <>
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
