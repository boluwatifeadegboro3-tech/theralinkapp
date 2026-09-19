import { Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

export const SUPPORT_EMAIL = 'info@theralinkapp.me';

interface Props {
  children?: React.ReactNode;
  subject?: string;
  className?: string;
  withIcon?: boolean;
}

/**
 * Standardised "contact the Theralink team" link.
 * Renders a highlighted mailto → info@theralinkapp.me so the support
 * path is always the same, obvious, and one-tap on mobile.
 */
export function SupportLink({ children, subject, className, withIcon }: Props) {
  const { t } = useTranslation('support');
  const href = subject
    ? `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`
    : `mailto:${SUPPORT_EMAIL}`;
  return (
    <a
      href={href}
      className={cn(
        'inline-flex items-center gap-1 font-medium text-primary underline underline-offset-4 hover:text-primary/80',
        className,
      )}
    >
      {withIcon && <Mail className="h-3.5 w-3.5" />}
      {children ?? t('supportLink.defaultLabel')}
    </a>
  );
}
