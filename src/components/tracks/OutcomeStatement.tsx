import { Card, CardContent } from '@/components/ui/card';
import { Target, Flag, CheckCircle2 } from 'lucide-react';

type OutcomePosition = 'start' | 'midpoint' | 'completion';

interface OutcomeStatementProps {
  statement: string;
  position: OutcomePosition;
}

const positionConfig = {
  start: {
    icon: Target,
    label: 'What this track helps with',
    bgClass: 'bg-primary/5 border-primary/20',
    iconClass: 'text-primary',
  },
  midpoint: {
    icon: Flag,
    label: 'Halfway there — remember why you started',
    bgClass: 'bg-amber-500/5 border-amber-500/20',
    iconClass: 'text-amber-500',
  },
  completion: {
    icon: CheckCircle2,
    label: 'You did it — here\'s what you worked toward',
    bgClass: 'bg-success/5 border-success/20',
    iconClass: 'text-success',
  },
};

export function OutcomeStatement({ statement, position }: OutcomeStatementProps) {
  const config = positionConfig[position];
  const Icon = config.icon;

  return (
    <Card className={`animate-fade-in ${config.bgClass}`}>
      <CardContent className="py-4 flex items-start gap-3">
        <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${config.iconClass}`} />
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
            {config.label}
          </p>
          <p className="text-sm text-foreground">{statement}</p>
        </div>
      </CardContent>
    </Card>
  );
}
