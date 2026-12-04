import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

const STEP_KEYS = ['trigger', 'anxiousThought', 'physicalResponse', 'avoidance', 'reinforcement'] as const;
const STEP_COLORS = [
  'bg-red-100 text-red-700 border-red-200',
  'bg-orange-100 text-orange-700 border-orange-200',
  'bg-yellow-100 text-yellow-700 border-yellow-200',
  'bg-blue-100 text-blue-700 border-blue-200',
  'bg-purple-100 text-purple-700 border-purple-200',
];

export function AnxietyCycleExplainer() {
  const { t } = useTranslation('tools');
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const CYCLE_STEPS = STEP_KEYS.map((key, i) => ({
    label: t(`anxietyCycle.steps.${key}.label`),
    description: t(`anxietyCycle.steps.${key}.description`),
    color: STEP_COLORS[i],
  }));

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">{t('anxietyCycle.title')}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {t('anxietyCycle.description')}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <ToolHowToCard foldSummary howTo={{
            summary: t('anxietyCycle.howToSummary'),
            steps: t('anxietyCycle.howToSteps', { returnObjects: true }) as string[],
          }} />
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
              <span className="text-xs text-muted-foreground italic">{t('anxietyCycle.cycleRepeatsNote')}</span>
            </div>
          </div>

          {/* Key takeaway */}
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <Lightbulb className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-foreground">{t('anxietyCycle.keyTakeawayLabel')}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('anxietyCycle.keyTakeawayText')}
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
            {t('anxietyCycle.tryThoughtChallengerBtn')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
