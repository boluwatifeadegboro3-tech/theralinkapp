import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface MoodTrendBadgeProps {
  trend: 'improving' | 'stable' | 'high_stress';
}

export function MoodTrendBadge({ trend }: MoodTrendBadgeProps) {
  const config = {
    improving: { icon: TrendingUp, label: 'Improving', className: 'bg-success/10 text-success border-success/20' },
    stable: { icon: TrendingDown, label: 'Stable', className: 'bg-primary/10 text-primary border-primary/20' },
    high_stress: { icon: AlertTriangle, label: 'High Stress', className: 'bg-destructive/10 text-destructive border-destructive/20' },
  }[trend];

  const Icon = config.icon;

  return (
    <Badge variant="outline" className={cn('gap-1 py-1 px-3 text-xs font-medium', config.className)}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
