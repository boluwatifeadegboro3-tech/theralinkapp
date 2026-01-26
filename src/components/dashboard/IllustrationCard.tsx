import { memo, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DashboardIllustration, type IllustrationType } from './DashboardIllustration';

interface IllustrationCardProps {
  illustration: IllustrationType;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  onClick?: () => void;
  variant?: 'primary' | 'success' | 'muted';
  completed?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children?: ReactNode;
}

export const IllustrationCard = memo(function IllustrationCard({
  illustration,
  title,
  description,
  actionLabel,
  actionHref,
  onClick,
  variant = 'primary',
  completed = false,
  disabled = false,
  size = 'md',
  className,
  children,
}: IllustrationCardProps) {
  const cardContent = (
    <div 
      className={cn(
        'flex flex-col items-center text-center p-6 rounded-2xl',
        'bg-card border border-border/50',
        'shadow-sm hover:shadow-md transition-shadow duration-200',
        className
      )}
    >
      <DashboardIllustration 
        type={illustration} 
        size={size}
        variant={completed ? 'success' : variant}
        className={completed ? 'opacity-80' : ''}
      />
      
      <h3 className="text-lg font-semibold mt-4 mb-1.5 text-foreground">
        {title}
      </h3>
      
      {description && (
        <p className="text-sm text-muted-foreground mb-4 max-w-[200px]">
          {description}
        </p>
      )}

      {children}
      
      {actionLabel && (
        <Button 
          variant={completed ? 'outline' : 'hero'} 
          className="w-full max-w-[200px] rounded-full mt-2"
          disabled={disabled}
          onClick={onClick}
        >
          {completed && <span className="mr-1">✓</span>}
          {actionLabel}
        </Button>
      )}
    </div>
  );

  if (actionHref && !disabled) {
    return (
      <Link to={actionHref} className="block">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
});
