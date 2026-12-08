import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, ArrowLeftRight } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { useAuth } from '@/lib/auth';
import { therapistFullName } from '@/lib/therapistName';
import { cn } from '@/lib/utils';
import { useTherapistRequestCount } from '@/hooks/useTherapistRequestCount';
import { useTherapistUnreadMessageCount } from '@/hooks/useTherapistUnreadMessageCount';
import { CONSOLE_MAIN, CONSOLE_PRACTICE, consoleSection, markPreviewAsClient, type ConsoleNavItem } from './consoleNav';

export type TherapistView =
  | 'dashboard'
  | 'clients'
  | 'tasks'
  | 'requests'
  | 'sessions'
  | 'messages'
  | 'workspace'
  | 'saved'
  | 'insights'
  | 'notifications'
  | 'analytics'
  | 'admin'
  | 'settings'
  | 'profile';

interface TherapistSidebarProps {
  activeView: TherapistView;
  onViewChange: (view: TherapistView) => void;
  /** `rail` is the narrow icon-and-label column used on tablets. */
  variant?: 'full' | 'rail';
}

/**
 * The console's side navigation: five main places, then quieter practice
 * links, then who is signed in. Computers get the full column, tablets the
 * rail; phones use TherapistBottomNav with the same places.
 */
export function TherapistSidebar({ activeView, onViewChange, variant = 'full' }: TherapistSidebarProps) {
  const { t } = useTranslation('therapist');
  const requestCount = useTherapistRequestCount();
  const unreadMessageCount = useTherapistUnreadMessageCount();
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();
  const current = consoleSection(activeView);
  const rail = variant === 'rail';
  const fullName = therapistFullName(profile as any, '');
  const initials = fullName
    .replace(/^(dr|mr|mrs|ms|mx)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'T';

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const badgeFor = (key: TherapistView) =>
    key === 'clients' ? requestCount : key === 'messages' ? unreadMessageCount : 0;

  const badgeLabel = (key: TherapistView, count: number) =>
    key === 'clients'
      ? t('consoleNav.requestsWaiting', { count, defaultValue: count === 1 ? '{{count}} request waiting' : '{{count}} requests waiting' })
      : t('consoleNav.unreadMessages', { count, defaultValue: count === 1 ? '{{count}} unread message' : '{{count}} unread messages' });

  const renderMain = (item: ConsoleNavItem) => {
    const isActive = current === item.key;
    const badge = badgeFor(item.key);
    const label = t(item.labelKey, item.label);
    return (
      <li key={item.key}>
        <button
          type="button"
          data-tour={item.tourId}
          aria-current={isActive ? 'page' : undefined}
          aria-label={badge > 0 ? `${label}, ${badgeLabel(item.key, badge)}` : undefined}
          onClick={() => onViewChange(item.key)}
          className={cn(
            'relative w-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40',
            rail
              ? 'flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[12px] font-semibold'
              : 'flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px]',
            isActive
              ? 'bg-forest text-cream font-semibold'
              : 'text-foreground/80 hover:bg-card hover:text-foreground font-medium',
          )}
        >
          <span className="relative flex">
            <item.icon className={rail ? 'h-[22px] w-[22px]' : 'h-5 w-5'} strokeWidth={1.7} aria-hidden="true" />
            {rail && badge > 0 && (
              <span className="absolute -top-1 -right-2 h-2.5 w-2.5 rounded-full bg-secondary ring-2 ring-background" aria-hidden="true" />
            )}
          </span>
          <span className={rail ? 'leading-tight' : 'flex-1 text-left'}>{label}</span>
          {!rail && badge > 0 && (
            <span
              aria-hidden="true"
              className={cn(
                'ml-auto min-w-[22px] rounded-full px-2 py-0.5 text-center text-[12px] font-semibold tabular-nums',
                isActive ? 'bg-cream text-forest' : 'bg-forest text-cream',
              )}
            >
              {badge > 99 ? '99+' : badge}
            </span>
          )}
        </button>
      </li>
    );
  };

  if (rail) {
    return (
      <nav aria-label={t('consoleNav.railAriaLabel', 'Console places')} className="flex h-screen w-[92px] flex-col items-center border-r border-border/60 bg-muted/40 py-5">
        <TheralinkMark className="mb-6 h-7 w-7 text-forest" />
        <ul className="flex w-full flex-col gap-1.5 px-2">
          {CONSOLE_MAIN.map(renderMain)}
        </ul>
        <div className="mt-auto flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => onViewChange('profile')}
            aria-label={t('consoleNav.yourAccount', 'Your profile and practice')}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-pale text-sm font-semibold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
          >
            {initials}
          </button>
        </div>
      </nav>
    );
  }

  return (
    <nav aria-label={t('consoleNav.ariaLabel', 'Therapist console')} className="flex h-screen w-[256px] flex-col border-r border-border/60 bg-muted/40 px-4 py-6">
      <div className="flex items-center gap-2.5 px-2 pb-6">
        <TheralinkMark className="h-7 w-7 text-forest" />
        <span className="font-display text-[24px] leading-none tracking-tight text-forest">Theralink</span>
      </div>

      <ul className="flex flex-col gap-1">
        {CONSOLE_MAIN.map(renderMain)}
      </ul>

      <div className="mx-2 mb-3 mt-6 border-t border-border/70" />
      <p className="px-3 pb-1 text-[13px] text-muted-foreground">{t('consoleNav.yourPractice', 'Your practice')}</p>
      <ul className="flex flex-col">
        {CONSOLE_PRACTICE.map((item) => {
          const isActive = current === item.key;
          return (
            <li key={item.key}>
              <button
                type="button"
                data-tour={item.tourId}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onViewChange(item.key)}
                className={cn(
                  'flex min-h-10 w-full items-center rounded-xl px-3 text-left text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40',
                  isActive ? 'bg-card font-semibold text-forest' : 'text-muted-foreground hover:bg-card hover:text-foreground',
                )}
              >
                {t(item.labelKey, item.label)}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto rounded-2xl border border-border/70 bg-card p-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-pale text-sm font-semibold text-forest" aria-hidden="true">{initials}</span>
          <p className="min-w-0 flex-1 truncate text-[14px] font-semibold text-foreground">{fullName || t('consoleNav.you', 'You')}</p>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label={t('therapistHelpSupportCard.signOut')}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <Link to="/dashboard?as=client" onClick={markPreviewAsClient} className="mt-2 flex h-9 items-center justify-center gap-1.5 rounded-xl bg-muted/60 text-[13px] font-semibold text-forest hover:bg-muted">
          <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
          {t('consoleNav.switchToOwnApp', 'Switch to my own app')}
        </Link>
      </div>
    </nav>
  );
}
