import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ClientSidebar } from './ClientSidebar';
import { cn } from '@/lib/utils';

interface DesktopShellProps {
  children: ReactNode;
  /** Optional right rail rendered on lg+ only (e.g. Thera AI quick access, next session). */
  rightRail?: ReactNode;
  /** Cap the main column for prose-heavy pages. Defaults to none — pages decide. */
  className?: string;
}

/**
 * Authenticated client layout shell.
 *
 * Layout:
 *   - <lg : children only; the existing MobileBottomNav handles nav.
 *   - lg+ : [Sidebar 220px] [Main 1fr] [RightRail 320px optional]
 *
 * Design tokens (colors, spacing, fonts, radii) are inherited; this shell only changes
 * the page composition for large viewports per the full-width desktop layout spec.
 */
export function DesktopShell({ children, rightRail, className }: DesktopShellProps) {
  const { t } = useTranslation('layout');
  return (
    <div className="lg:flex lg:items-start lg:gap-8 lg:pr-6 xl:gap-10 xl:pr-8">
      <ClientSidebar />
      <div
        className={cn(
          'flex-1 min-w-0 w-full',
          className
        )}
      >
        {children}
      </div>
      {rightRail && (
        <aside
          className="hidden xl:block w-[320px] shrink-0 sticky top-4 self-start max-h-[calc(100dvh-2rem)] overflow-y-auto pr-1 space-y-4"
          aria-label={t('secondaryContent')}
        >
          {rightRail}
        </aside>
      )}
    </div>
  );
}
