import { Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface PrivacyNoteProps {
  className?: string;
  /** Shorter variant for tight spaces (composers, cards). */
  short?: boolean;
}

/**
 * The one consistent privacy line used everywhere people share something.
 * Deliberately quiet: reassurance, not a banner.
 */
export function PrivacyNote({ className, short = false }: PrivacyNoteProps) {
  const { t } = useTranslation('common');
  return (
    <p
      className={cn(
        'flex items-center gap-1.5 text-[11.5px] leading-snug text-muted-foreground',
        className,
      )}
    >
      <Lock className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
      <span>
        {short ? t('privacyNote.short') : t('privacyNote.full')}
      </span>
    </p>
  );
}
