import { motion } from 'framer-motion';
import { Brain, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';

interface AIStep {
  step: number;
  title: string;
  instruction: string;
}

interface AIResponse {
  insight: string;
  steps: AIStep[];
  technique: string | null;
  encouragement: string;
}

interface AISupportPhaseProps {
  aiResponse: AIResponse;
  onContinue: () => void;
}

export function AISupportPhase({ aiResponse, onContinue }: AISupportPhaseProps) {
  const handleContinue = () => {
    haptics.tap();
    onContinue();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col min-h-[400px] px-6 py-4 overflow-y-auto"
    >
      {/* AI Insight */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Brain className="w-4 h-4 text-primary" />
          </div>
          <span className="text-sm font-medium text-muted-foreground">AI Support</span>
        </div>
        <p className="text-lg text-foreground leading-relaxed">
          {aiResponse.insight}
        </p>
      </div>

      {/* Personalized Steps */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">
          What you can do now:
        </h3>
        <div className="space-y-3">
          {aiResponse.steps.map((step, index) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.15 }}
              className="flex gap-3 p-3 bg-muted/50 rounded-lg"
            >
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-medium text-primary">{step.step}</span>
              </div>
              <div>
                <h4 className="font-medium text-foreground text-sm">
                  {step.title}
                </h4>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {step.instruction}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Technique suggestion if available */}
      {aiResponse.technique && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mb-6 p-3 border border-primary/20 rounded-lg bg-primary/5"
        >
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary" />
            <span className="text-sm text-foreground">
              A <span className="font-medium capitalize">{aiResponse.technique.replace('-', ' ')}</span> exercise might help
            </span>
          </div>
        </motion.div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Continue button */}
      <Button
        onClick={handleContinue}
        className="w-full min-h-[56px] mt-4"
        size="lg"
      >
        Continue
      </Button>
    </motion.div>
  );
}
