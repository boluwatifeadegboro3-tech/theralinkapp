import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface LoadFailedProps {
  onRetry: () => void;
  /** Says what is missing, when the general line is not enough. */
  message?: string;
  className?: string;
}

/**
 * Shown when saved information could not be read. Never show an empty state
 * instead: "nothing here" would be untrue, and an empty form could be saved
 * over what the person already had.
 */
export function LoadFailed({ onRetry, message, className }: LoadFailedProps) {
  const { t } = useTranslation('common');
  return (
    <div role="alert" className={cn('rounded-3xl border border-card-border bg-card px-5 py-6 text-center', className)}>
      <p className="text-[15px] leading-relaxed text-foreground">{message ?? t('errorUi.pageBoundary.body')}</p>
      <Button type="button" variant="outline" className="mt-3 rounded-full" onClick={onRetry}>{t('actions.tryAgain')}</Button>
    </div>
  );
}
