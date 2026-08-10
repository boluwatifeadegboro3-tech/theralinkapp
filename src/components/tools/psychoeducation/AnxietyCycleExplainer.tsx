import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const CYCLE_STEPS = [
  { label: 'Trigger', description: 'Something happens. an event, thought, or memory', color: 'bg-red-100 text-red-700 border-red-200' },
  { label: 'Anxious thought', description: '"What if something bad happens?". catastrophic interpretation', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  { label: 'Physical response', description: 'Heart racing, sweating, tight chest, shallow breathing', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  { label: 'Avoidance', description: 'Escape the situation to feel temporary relief', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { label: 'Reinforcement', description: 'The brain learns: "Avoidance = safety". anxiety grows stronger', color: 'bg-purple-100 text-purple-700 border-purple-200' },
];

export function AnxietyCycleExplainer() {
  const { t } = useTranslation('tools');
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState<number | null>(null);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">The Anxiety Cycle</CardTitle>
          <p className="text-sm text-muted-foreground">
            Anxiety feeds itself through a loop. Understanding this cycle is the first step to breaking it.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Visual cycle */}
          <div className="relative">
            <div className="space-y-2">
              {CYCLE_STEPS.map((step, i) => (
                <button
                  key={step.label}
                  onClick={() => setActiveStep(activeStep === i ? null : i)}
                  className={`w-full text-left rounded-lg border p-3 transition-all ${step.color} ${activeStep === i ? 'ring-2 ring-primary/30 scale-[1.01]' : 'opacity-80 hover:opacity-100'}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">{i + 1}. {step.label}</p>
                      {activeStep === i && (
                        <p className="text-xs mt-1 opacity-90">{step.description}</p>
                      )}
                    </div>
                    {i < CYCLE_STEPS.length - 1 && (
                      <ArrowRight className="h-4 w-4 shrink-0 opacity-50" />
                    )}
                  </div>
                </button>
              ))}
            </div>
            {/* Loop arrow indicator */}
            <div className="text-center mt-2">
              <span className="text-xs text-muted-foreground italic">↻ The cycle repeats and intensifies over time</span>
            </div>
          </div>

          {/* Key takeaway */}
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <Lightbulb className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-foreground">Key takeaway</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Avoidance provides short-term relief but long-term harm. Breaking the cycle means gradually facing fears instead of avoiding them. this is the basis of exposure therapy.
                </p>
              </div>
            </div>
          </div>

          {/* Related tool */}
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => navigate('/tools?tool=thought-challenge')}
          >
            Try the Thought Challenger →
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
