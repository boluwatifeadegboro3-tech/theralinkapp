import { Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { useSay } from '@/i18n/plain';

interface PrivacyNoteProps {
  className?: string;
  /** Shorter variant for tight spaces (composers, cards). */
  short?: boolean;
}

/**
 * The one consistent privacy line used everywhere people share something.
 * Deliberately quiet: reassurance, not a banner. Someone with a therapist may
 * be sharing, so they are never told it is private to them alone.
 */
export function PrivacyNote({ className, short = false }: PrivacyNoteProps) {
  const say = useSay();
  const { t } = useTranslation('common');
  const { hasTherapist, loading } = useLinkedTherapist();
  if (loading) return <p className={cn('text-[11.5px] leading-snug', className)} aria-hidden="true">{say(' ')}</p>;
  return (
    <p
      className={cn(
        'flex items-center gap-1.5 text-[11.5px] leading-snug text-muted-foreground',
        className,
      )}
    >
      <Lock className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
      <span>
        {hasTherapist ? t('privacyNote.withTherapist', 'Your therapist only sees what you share in Privacy settings.')
          : short ? t('privacyNote.short') : t('privacyNote.full')}
      </span>
    </p>
  );
}
