import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface PagePurposeProps {
  eyebrow?: string;
  children: ReactNode;
}

/**
 * A short, one-line description that gives every feature page a purpose.
 * Renders an eyebrow + descriptive sentence so new users always know what
 * a page is for at a glance.
 */
export function PagePurpose({ eyebrow, children }: PagePurposeProps) {
  const { t } = useTranslation('layout');
  return (
    <div className="rounded-2xl border-[1.5px] border-card-border bg-card/60 px-4 py-3 mb-4">
      <p className="eyebrow mb-1" style={{ color: 'hsl(var(--sage))' }}>{eyebrow ?? t('pagePurpose.defaultEyebrow')}</p>
      <p className="text-sm text-foreground/85 leading-snug">{children}</p>
    </div>
  );
}
