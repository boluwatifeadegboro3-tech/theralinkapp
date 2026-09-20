import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

/**
 * Shown wherever a therapist has turned on "LGBTQ+ affirming practice".
 * Uses the pride gradient defined as --gradient-pride in the design system.
 */
export function LgbtqAffirmingBadge({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { t } = useTranslation('therapist');
  return (
    <span
      className={cn('inline-block rounded-full p-[1.5px] align-middle', className)}
      style={{ background: 'var(--gradient-pride)' }}
    >
      <span
        className={cn(
          'flex items-center gap-1 rounded-full bg-card font-medium text-foreground',
          compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs',
        )}
      >
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ background: 'var(--gradient-pride)' }}
        />
        {t('lgbtqAffirmingBadge.label')}
      </span>
    </span>
  );
}
