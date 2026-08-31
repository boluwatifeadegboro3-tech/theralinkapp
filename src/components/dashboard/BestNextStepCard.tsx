import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useBestNextStep } from '@/hooks/useBestNextStep';

export function BestNextStepCard() {
  const navigate = useNavigate();
  const { step } = useBestNextStep();
  if (!step) return null;

  return (
    <button
      type="button"
      onClick={() => navigate(step.to)}
      className="w-full text-left rounded-3xl p-6 md:p-7 border border-primary/15 hover:border-primary/30 transition-colors"
      style={{ background: 'linear-gradient(135deg, #f5ede8 0%, #f0faf4 100%)' }}
      aria-label={`${step.eyebrow}: ${step.cta}`}
    >
      <p className="eyebrow mb-2" style={{ color: 'hsl(var(--sage))' }}>{step.eyebrow}</p>
      <p className="font-display font-light text-xl md:text-2xl text-foreground leading-snug mb-4">
        {step.message}
      </p>
      <span className="inline-flex items-center gap-1.5 text-base font-medium text-primary">
        {step.cta}
        <ArrowRight className="h-4 w-4" />
      </span>
    </button>
  );
}
