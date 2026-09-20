import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

interface TrackProgressBarProps {
  progress: number;
  totalModules?: number;
  completedModules?: number;
  showMilestones?: boolean;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const milestones = [25, 50, 75];

export function TrackProgressBar({
  progress,
  totalModules,
  completedModules,
  showMilestones = true,
  showLabel = false,
  size = 'md',
  className,
}: TrackProgressBarProps) {
  const { t } = useTranslation('tracks');
  const heightClass = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  }[size];

  const getProgressColor = () => {
    if (progress >= 100) return 'bg-success';
    if (progress >= 75) return 'bg-gradient-to-r from-primary to-success';
    if (progress >= 50) return 'bg-gradient-to-r from-primary/80 to-primary';
    return 'bg-primary';
  };

  return (
    <div className={cn('w-full', className)}>
      {showLabel && totalModules && completedModules !== undefined && (
        <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
          <span>{t('trackProgressBar.progressLabel', { completed: completedModules, total: totalModules })}</span>
          <span className="font-medium">{progress}%</span>
        </div>
      )}
      
      <div className={cn('relative w-full overflow-hidden rounded-full bg-muted', heightClass)}>
        {/* Progress fill with animation */}
        <div
          className={cn(
            'h-full transition-all duration-500 ease-out rounded-full',
            getProgressColor()
          )}
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
        
        {/* Milestone markers */}
        {showMilestones && (
          <div className="absolute inset-0 flex items-center">
            {milestones.map((milestone) => (
              <div
                key={milestone}
                className={cn(
                  'absolute w-0.5 h-full transition-colors duration-300',
                  progress >= milestone ? 'bg-background/30' : 'bg-muted-foreground/20'
                )}
                style={{ left: `${milestone}%` }}
              />
            ))}
          </div>
        )}
      </div>
      
      {/* Milestone labels (optional, for larger sizes) */}
      {showMilestones && size === 'lg' && (
        <div className="relative mt-1">
          {milestones.map((milestone) => (
            <span
              key={milestone}
              className={cn(
                'absolute text-[10px] -translate-x-1/2 transition-colors',
                progress >= milestone ? 'text-primary' : 'text-muted-foreground/50'
              )}
              style={{ left: `${milestone}%` }}
            >
              {milestone}%
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
