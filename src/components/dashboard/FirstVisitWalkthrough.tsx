import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart3, MessageCircle, BookOpen, ArrowRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const steps = [
  {
    icon: BarChart3,
    titleKey: 'walkthrough.step1Title',
    descKey: 'walkthrough.step1Desc',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
  },
  {
    icon: MessageCircle,
    titleKey: 'walkthrough.step2Title',
    descKey: 'walkthrough.step2Desc',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
  },
  {
    icon: BookOpen,
    titleKey: 'walkthrough.step3Title',
    descKey: 'walkthrough.step3Desc',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10',
  },
];

export function FirstVisitWalkthrough() {
  const { t } = useTranslation('dashboard');
  const [currentStep, setCurrentStep] = useState(0);
  const [visible, setVisible] = useState(() => {
    return localStorage.getItem('theralink_walkthrough_seen') !== 'true';
  });

  if (!visible) return null;

  const dismiss = () => {
    localStorage.setItem('theralink_walkthrough_seen', 'true');
    setVisible(false);
  };

  const step = steps[currentStep];
  const Icon = step.icon;
  const isLast = currentStep === steps.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="bg-card border border-border rounded-2xl shadow-xl max-w-sm w-full p-6 space-y-5">
        <div className="flex justify-between items-start">
          <div className={`w-12 h-12 rounded-full ${step.bgColor} flex items-center justify-center`}>
            <Icon className={`h-6 w-6 ${step.color}`} />
          </div>
          <Button variant="ghost" size="icon" onClick={dismiss} className="h-8 w-8 -mt-1 -mr-1">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-foreground mb-1">{t(step.titleKey)}</h3>
          <p className="text-sm text-muted-foreground">{t(step.descKey)}</p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-1.5">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === currentStep ? 'w-6 bg-primary' : 'w-1.5 bg-muted-foreground/30'
              }`}
            />
          ))}
        </div>

        <Button
          className="w-full"
          onClick={() => {
            if (isLast) {
              dismiss();
            } else {
              setCurrentStep(currentStep + 1);
            }
          }}
        >
          {isLast ? t('walkthrough.getStarted') : t('walkthrough.next')}
          <ArrowRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
