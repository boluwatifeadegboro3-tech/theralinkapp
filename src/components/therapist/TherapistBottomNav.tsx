import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { CalendarDays, Home, Users, Inbox, MoreHorizontal, Bell, BarChart3, CheckSquare, ClipboardEdit, UserCircle, CreditCard, Settings, MessageCircle, LogOut, BookMarked } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import type { TherapistView } from './TherapistSidebar';
import { useTherapistRequestCount } from '@/hooks/useTherapistRequestCount';
import { useTherapistUnreadMessageCount } from '@/hooks/useTherapistUnreadMessageCount';
import { useNotifications } from '@/hooks/useNotifications';
import { useAuth } from '@/lib/auth';

interface NavItem {
  key: TherapistView;
  labelKey: string;
  icon: LucideIcon;
}

// Primary tabs kept visible in the bottom bar (must stay ≤ 5 including More).
const PRIMARY_ITEMS: NavItem[] = [
  { key: 'dashboard', labelKey: 'therapistBottomNav.items.home', icon: Home },
  { key: 'workspace', labelKey: 'therapistBottomNav.items.workspace', icon: ClipboardEdit },
  { key: 'requests', labelKey: 'therapistBottomNav.items.requests', icon: Inbox },
  { key: 'notifications', labelKey: 'therapistBottomNav.items.alerts', icon: Bell },
];

// Everything else the sidebar exposes on desktop — surfaced via a "More" sheet
// so mobile / tablet users can still reach Insights, Notifications, Analytics
// and workspace/settings/billing without opening the sidebar. Split into the
// same Main/Manage groups the desktop sidebar already uses, instead of one
// ungrouped grid of 9 destinations.
const MORE_MAIN_ITEMS: NavItem[] = [
  { key: 'clients', labelKey: 'therapistBottomNav.items.clients', icon: Users },
  { key: 'tasks', labelKey: 'therapistBottomNav.items.tasks', icon: CheckSquare },
  { key: 'messages', labelKey: 'therapistBottomNav.items.messages', icon: MessageCircle },
  { key: 'sessions', labelKey: 'therapistBottomNav.items.sessions', icon: CalendarDays },
  { key: 'saved', labelKey: 'therapistBottomNav.items.saved', icon: BookMarked },
];

const MORE_PRACTICE_ITEMS: NavItem[] = [
  { key: 'insights', labelKey: 'therapistBottomNav.items.insights', icon: TheralinkMark },
  { key: 'analytics', labelKey: 'therapistBottomNav.items.analytics', icon: BarChart3 },
];

const MORE_MANAGE_ITEMS: NavItem[] = [
  { key: 'profile', labelKey: 'therapistBottomNav.items.profile', icon: UserCircle },
  { key: 'admin', labelKey: 'therapistBottomNav.items.admin', icon: CreditCard },
  { key: 'settings', labelKey: 'therapistBottomNav.items.settings', icon: Settings },
];

const MORE_ITEMS: NavItem[] = [...MORE_MAIN_ITEMS, ...MORE_PRACTICE_ITEMS, ...MORE_MANAGE_ITEMS];

interface TherapistBottomNavProps {
  activeView: TherapistView;
  onViewChange: (view: TherapistView) => void;
}

export function TherapistBottomNav({ activeView, onViewChange }: TherapistBottomNavProps) {
  const { t } = useTranslation('therapist');
  const [isBelowLg, setIsBelowLg] = useState<boolean>(() =>
    typeof window === 'undefined' ? true : window.innerWidth < 1024,
  );
  const [moreOpen, setMoreOpen] = useState(false);
  const requestCount = useTherapistRequestCount();
  const unreadMessageCount = useTherapistUnreadMessageCount();
  const { unreadCount } = useNotifications();
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    setMoreOpen(false);
    await signOut();
    navigate('/');
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(max-width: 1023.98px)');
    const onChange = () => setIsBelowLg(window.innerWidth < 1024);
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, []);

  if (!isBelowLg || typeof document === 'undefined') return null;

  const isMoreActive = MORE_ITEMS.some((i) => i.key === activeView);
  const moreBadgeCount = unreadMessageCount;
  const moreItemBadge = (key: TherapistView) => (key === 'messages' ? unreadMessageCount : 0);

  const renderTab = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = activeView === item.key;
    const badge =
      item.key === 'requests' ? requestCount : item.key === 'notifications' ? unreadCount : 0;
    const label = t(item.labelKey);
    return (
      <Button variant="ghost"
        key={item.key}
        type="button"
        onClick={() => onViewChange(item.key)}
        role="menuitem"
        aria-current={isActive ? 'page' : undefined}
        aria-label={
          badge > 0
            ? t('therapistBottomNav.navigateToWithBadge', { label, count: badge })
            : t('therapistBottomNav.navigateTo', { label })
        }
        className={`relative flex flex-col items-center gap-0.5 min-w-[56px] min-h-[48px] px-2 py-1.5 transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2 rounded-lg ${
          isActive ? 'text-primary' : 'text-ink-muted hover:text-foreground'
        }`}
      >
        <span className="relative">
          <Icon className="h-5 w-5" aria-hidden="true" strokeWidth={isActive ? 2 : 1.6} />
          {badge > 0 && (
            <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-destructive text-destructive-foreground text-[9px] font-semibold leading-4 text-center">
              {badge > 9 ? '9+' : badge}
            </span>
          )}
        </span>
        <span className="text-[10px] font-sans font-medium tracking-wide">{label}</span>
        {isActive && (
          <span
            className="absolute -top-0.5 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full bg-primary"
            aria-hidden="true"
          />
        )}
      </Button>
    );
  };

  const nav = (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-card-border"
      // Promotes this fixed+backdrop-blur bar to its own GPU compositing
      // layer. Without it, iPad/iOS Safari can visibly detach a `position:
      // fixed` element during momentum scroll, making it appear to scroll
      // along with the content instead of staying pinned to the screen
      // edge. MobileBottomNav.tsx never showed this because its show/hide
      // animation already keeps a `transform` (and willChange) applied at
      // all times, which has the same effect as a side effect.
      style={{ paddingBottom: 'env(safe-area-inset-bottom)', transform: 'translateZ(0)', willChange: 'transform' }}
      aria-label={t('therapistBottomNav.navAriaLabel')}
      role="navigation"
    >
      <div className="flex items-center justify-around py-2.5" role="menubar">
        {PRIMARY_ITEMS.map(renderTab)}

        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost"
              type="button"
              role="menuitem"
              aria-label={t('therapistBottomNav.more')}
              className={`relative flex flex-col items-center gap-0.5 min-w-[56px] min-h-[48px] px-2 py-1.5 transition-all active:scale-95 rounded-lg ${
                isMoreActive ? 'text-primary' : 'text-ink-muted hover:text-foreground'
              }`}
            >
              <span className="relative">
                <MoreHorizontal className="h-5 w-5" strokeWidth={isMoreActive ? 2 : 1.6} />
                {moreBadgeCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 h-2.5 w-2.5 rounded-full bg-destructive" aria-hidden="true" />
                )}
              </span>
              <span className="text-[10px] font-sans font-medium tracking-wide">{t('therapistBottomNav.more')}</span>
              {isMoreActive && (
                <span
                  className="absolute -top-0.5 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full bg-primary"
                  aria-hidden="true"
                />
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="rounded-t-xl max-h-[85dvh] overflow-y-auto px-6">
            <SheetHeader>
              <SheetTitle>{t('therapistBottomNav.more')}</SheetTitle>
            </SheetHeader>
            <div className="mt-6 pb-6 space-y-6">
              {[
                { labelKey: 'therapistSidebar.groups.main', items: MORE_MAIN_ITEMS },
                { labelKey: 'therapistBottomNav.practice', items: MORE_PRACTICE_ITEMS },
                { labelKey: 'therapistSidebar.groups.manage', items: MORE_MANAGE_ITEMS },
              ].map((group) => (
                <div key={group.labelKey}>
                  <p className="text-xs font-medium text-muted-foreground px-1 mb-2">
                    {t(group.labelKey, { defaultValue: 'Practice' })}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 rounded-xl border border-border bg-card p-1.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeView === item.key;
                      const badge = moreItemBadge(item.key);
                      const label = t(item.labelKey);
                      return (
                        <Button variant="ghost"
                          key={item.key}
                          type="button"
                          onClick={() => {
                            onViewChange(item.key);
                            setMoreOpen(false);
                          }}
                          className={`flex h-11 w-full items-center justify-start gap-3 rounded-md px-3 text-left transition-colors ${
                            isActive
                              ? 'bg-primary/5 text-primary'
                              : 'text-foreground hover:bg-muted'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="text-sm font-medium flex-1 min-w-0 whitespace-normal">{label}</span>
                          {badge > 0 && (
                            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-semibold leading-[18px] text-center">
                              {badge > 9 ? '9+' : badge}
                            </span>
                          )}
                        </Button>
                      );
                    })}
                    {group.items === MORE_MANAGE_ITEMS && (
                      <Button variant="ghost"
                        type="button"
                        onClick={handleSignOut}
                        className="flex h-11 w-full items-center justify-start gap-3 rounded-md px-3 text-left transition-colors text-muted-foreground hover:bg-muted hover:text-destructive"
                      >
                        <LogOut className="h-4 w-4 shrink-0" />
                        <span className="text-sm font-medium flex-1 min-w-0 whitespace-normal">{t('therapistHelpSupportCard.signOut')}</span>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );

  return createPortal(nav, document.body);
}
