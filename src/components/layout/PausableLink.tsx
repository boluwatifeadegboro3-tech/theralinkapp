import { forwardRef } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { usePausedAreas } from '@/hooks/usePausedAreas';
import { useSay } from '@/i18n/plain';
import { cn } from '@/lib/utils';

/** Cards and ordinary links keep their destination, but show its pause status. */
export const PausableLink = forwardRef<HTMLAnchorElement, LinkProps>(function PausableLink(
  { to, className, children, 'aria-label': label, ...props }, ref,
) {
  const { isMarkedPaused } = usePausedAreas();
  const say = useSay();
  const paused = isMarkedPaused(typeof to === 'string' ? to : to.pathname ?? '');
  return (
    <Link {...props} ref={ref} to={to} data-paused={paused || undefined}
      className={cn(className, paused && 'paused-destination')}
      aria-label={paused && label ? say('{{name}}, paused for now', { name: label }) : label}>
      {children}
      {paused && <span className="inline-flex shrink-0 items-center gap-1.5">
        <Lock className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only">{say('Paused for now')}</span>
      </span>}
    </Link>
  );
});
