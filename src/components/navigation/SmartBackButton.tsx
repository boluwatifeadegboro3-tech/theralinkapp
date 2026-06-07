import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSmartBack } from '@/hooks/useSmartBack';
import { cn } from '@/lib/utils';

interface SmartBackButtonProps {
  /** Route to use when there is no in-app history (deep link / fresh tab). */
  fallback?: string;
  /** Visible label. Pass empty string for icon-only. */
  label?: string;
  variant?: 'ghost' | 'outline' | 'default' | 'secondary' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
  ariaLabel?: string;
  iconClassName?: string;
}

/**
 * Drop-in back button that follows the user's in-app navigation history
 * instead of always returning to the dashboard.
 */
export function SmartBackButton({
  fallback = '/dashboard',
  label = 'Back',
  variant = 'ghost',
  size = 'sm',
  className,
  ariaLabel,
  iconClassName,
}: SmartBackButtonProps) {
  const { goBack } = useSmartBack(fallback);
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={() => goBack(fallback)}
      aria-label={ariaLabel ?? label ?? 'Back'}
      className={cn('font-sans', className)}
    >
      <ArrowLeft className={cn('h-4 w-4', label ? 'mr-2' : '', iconClassName)} aria-hidden="true" />
      {label}
    </Button>
  );
}
