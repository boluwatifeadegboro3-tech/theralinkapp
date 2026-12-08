import { createPortal } from 'react-dom';
import { MoreHorizontal, LogOut, ArrowLeftRight, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import type { TherapistView } from './TherapistSidebar';
import { CONSOLE_MAIN, CONSOLE_PHONE_MORE_WORK, CONSOLE_PRACTICE, consoleSection, markPreviewAsClient, type ConsoleNavItem } from './consoleNav';
import { useTherapistRequestCount } from '@/hooks/useTherapistRequestCount';
import { useTherapistUnreadMessageCount } from '@/hooks/useTherapistUnreadMessageCount';
import { useNotifications } from '@/hooks/useNotifications';
import { useAuth } from '@/lib/auth';

interface TherapistBottomNavProps {
  activeView: TherapistView;
  onViewChange: (view: TherapistView) => void;
}

/** Phones only: below this width the console uses this bar; tablets get the rail. */
const PHONE_MAX = 767.98;

// Phone bar: the first four main places, then More (Insights and the practice links).
const PHONE_TABS = CONSOLE_MAIN.filter((i) => i.key !== 'insights');
const MORE_PRACTICE = CONSOLE_PRACTICE.filter((i) => i.key !== 'saved');
const MORE_KEYS = new Set<TherapistView>([...CONSOLE_PHONE_MORE_WORK, ...MORE_PRACTICE].map((i) => i.key));

export function TherapistBottomNav({ activeView, onViewChange }: TherapistBottomNavProps) {
  const { t } = useTranslation('therapist');
  const [isPhone, setIsPhone] = useState<boolean>(() =>
    typeof window === 'undefined' ? true : window.innerWidth <= PHONE_MAX,
  );
  const [moreOpen, setMoreOpen] = useState(false);
  const requestCount = useTherapistRequestCount();
  const unreadMessageCount = useTherapistUnreadMessageCount();
  const { unreadCount } = useNotifications();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const current = consoleSection(activeView);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia(`(max-width: ${PHONE_MAX}px)`);
    const onChange = () => setIsPhone(window.innerWidth <= PHONE_MAX);
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, []);

  if (!isPhone || typeof document === 'undefined') return null;

  const handleSignOut = async () => {
    setMoreOpen(false);
    await signOut();
    navigate('/');
  };

  const isMoreActive = MORE_KEYS.has(activeView) && !PHONE_TABS.some((i) => i.key === current);
  const badgeFor = (key: TherapistView) =>
    key === 'clients' ? requestCount : key === 'messages' ? unreadMessageCount : key === 'notifications' ? unreadCount : 0;

  const tabClass = (active: boolean) => cn(
    'relative flex min-h-[52px] flex-1 flex-col items-center justify-center gap-[3px] rounded-xl text-[12px] font-semibold transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40',
    active ? 'text-forest' : 'text-ink-muted hover:text-foreground',
  );

  const renderTab = (item: ConsoleNavItem) => {
    const Icon = item.icon;
    const isActive = current === item.key;
    const badge = badgeFor(item.key);
    const label = t(item.labelKey, item.label);
    return (
      <button
        key={item.key}
        type="button"
        onClick={() => onViewChange(item.key)}
        aria-current={isActive ? 'page' : undefined}
        aria-label={badge > 0 ? t('therapistBottomNav.navigateToWithBadge', { label, count: badge }) : label}
        className={tabClass(isActive)}
      >
        <span className="relative">
          <Icon className="h-[22px] w-[22px]" aria-hidden="true" strokeWidth={isActive ? 2 : 1.7} />
          {badge > 0 && (
            <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-secondary text-secondary-foreground text-[11px] font-bold leading-[18px] text-center" aria-hidden="true">
              {badge > 9 ? '9+' : badge}
            </span>
          )}
        </span>
        <span>{label}</span>
      </button>
    );
  };

  const moreRow = (item: ConsoleNavItem, last: boolean) => {
    const badge = badgeFor(item.key);
    return (
      <li key={item.key}>
        <button
          type="button"
          onClick={() => { onViewChange(item.key); setMoreOpen(false); }}
          aria-current={activeView === item.key ? 'page' : undefined}
          className={cn('flex min-h-[56px] w-full items-center gap-3 px-4 text-left text-[15px] font-medium text-foreground', !last && 'border-b border-border/60')}
        >
          <item.icon className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" strokeWidth={1.7} />
          <span className="flex-1">{t(item.labelKey, item.label)}</span>
          {badge > 0 && (
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[12px] font-semibold text-secondary-foreground">{badge > 9 ? '9+' : badge}</span>
          )}
          <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        </button>
      </li>
    );
  };

  const nav = (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-card-border bg-card/95 backdrop-blur-xl"
      // Own compositing layer so iOS Safari keeps the fixed bar pinned during momentum scroll.
      style={{ paddingBottom: 'env(safe-area-inset-bottom)', transform: 'translateZ(0)', willChange: 'transform' }}
      aria-label={t('therapistBottomNav.navAriaLabel')}
    >
      <div className="flex items-stretch gap-1 px-2 py-1.5">
        {PHONE_TABS.map(renderTab)}

        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetTrigger asChild>
            <button type="button" aria-label={t('therapistBottomNav.more')} className={tabClass(isMoreActive)}>
              <span className="relative">
                <MoreHorizontal className="h-[22px] w-[22px]" strokeWidth={isMoreActive ? 2 : 1.7} aria-hidden="true" />
                {unreadCount > 0 && <span className="absolute -top-1 -right-1.5 h-2.5 w-2.5 rounded-full bg-secondary" aria-hidden="true" />}
              </span>
              <span>{t('therapistBottomNav.more')}</span>
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-background px-5 pb-8">
            <SheetHeader className="text-left">
              <SheetTitle className="font-display text-2xl font-normal">{t('therapistBottomNav.more')}</SheetTitle>
              <SheetDescription className="sr-only">{t('consoleNav.moreDescription', 'Insights, notifications and your practice settings')}</SheetDescription>
            </SheetHeader>
            <div className="mt-5 space-y-5">
              <section>
                <h3 className="mb-2 px-1 text-[14px] font-semibold text-muted-foreground">{t('consoleNav.yourWork', 'Your work')}</h3>
                <ul className="overflow-hidden rounded-2xl border border-border/70 bg-card">
                  {CONSOLE_PHONE_MORE_WORK.map((item, i) => moreRow(item, i === CONSOLE_PHONE_MORE_WORK.length - 1))}
                </ul>
              </section>
              <section>
                <h3 className="mb-2 px-1 text-[14px] font-semibold text-muted-foreground">{t('consoleNav.yourPractice', 'Your practice')}</h3>
                <ul className="overflow-hidden rounded-2xl border border-border/70 bg-card">
                  {MORE_PRACTICE.map((item, i) => moreRow(item, i === MORE_PRACTICE.length - 1))}
                </ul>
              </section>
              <div className="grid gap-2">
                <Link
                  to="/dashboard?as=client"
                  onClick={() => { markPreviewAsClient(); setMoreOpen(false); }}
                  className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card text-[15px] font-semibold text-forest"
                >
                  <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                  {t('consoleNav.switchToOwnApp', 'Switch to my own app')}
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex h-12 items-center justify-center gap-2 rounded-2xl text-[15px] font-medium text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  {t('therapistHelpSupportCard.signOut')}
                </button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );

  return createPortal(nav, document.body);
}
