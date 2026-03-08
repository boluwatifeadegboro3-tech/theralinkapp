import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SkillMasteryBadgeProps {
  practiceCount: number;
  className?: string;
}

export function SkillMasteryBadge({ practiceCount, className }: SkillMasteryBadgeProps) {
  if (practiceCount < 3) return null;

  const level = practiceCount >= 10 ? 'expert' : practiceCount >= 5 ? 'proficient' : 'practiced';

  const labels = {
    practiced: 'Practiced',
    proficient: 'Proficient',
    expert: 'Expert',
  };

  const colors = {
    practiced: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    proficient: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    expert: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  };

  return (
    <span className={cn(
      'inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full border',
      colors[level],
      className
    )}>
      <CheckCircle2 className="w-2.5 h-2.5" />
      {labels[level]}
    </span>
  );
}
