import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LifeBuoy, Shield, Stethoscope, Building2 } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { MENU_GROUPS } from './clientNav';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Bottom sheet on phones, side panel from the rail on tablets. */
  side?: 'bottom' | 'left';
  /** Primary items already visible in the bar that opened this drawer. */
  hidePrimary?: string[];
}

/** One menu for everything that isn't on the phone bar or tablet rail. */
export function ClientMenuDrawer({ open, onOpenChange, side = 'bottom', hidePrimary = [] }: Props) {
  const { t } = useTranslation('common');
  const { userRole, profile } = useAuth();
  const close = () => onOpenChange(false);

  void hidePrimary;
  const portals: { to: string; label: string; Icon: typeof Shield }[] = [];
  if (userRole === 'therapist' || userRole === 'admin') portals.push({ to: '/therapist', label: t('nav.therapistConsole', 'Therapist console'), Icon: Stethoscope });
  if (userRole === 'admin') portals.push({ to: '/admin', label: t('nav.admin', 'Admin'), Icon: Shield });
  if (userRole === 'moderator' || userRole === 'admin') portals.push({ to: '/moderator', label: t('nav.moderation', 'Moderation'), Icon: Shield });
  if (profile?.organization_id) portals.push({ to: '/enterprise', label: t('nav.org', 'Org'), Icon: Building2 });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={side}
        className={cn(
          'overflow-y-auto bg-background',
          side === 'bottom' ? 'max-h-[85dvh] rounded-t-3xl pb-[calc(1.5rem+env(safe-area-inset-bottom))]' : 'w-[300px] sm:max-w-[300px]',
        )}
      >
        <SheetHeader className="text-left">
          <SheetTitle className="font-display text-2xl">{t('nav.menu', 'Menu')}</SheetTitle>
          <SheetDescription className="sr-only">{t('aria.mainNavigation')}</SheetDescription>
        </SheetHeader>

        <NavLink
          to="/get-help"
          onClick={close}
          className="mt-4 flex min-h-12 items-center gap-3 rounded-2xl border border-card-border bg-card px-4 py-3 text-[15px] font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <LifeBuoy className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block">{t('nav.getSupportNow', 'Get support now')}</span>
            <span className="block text-xs font-normal text-muted-foreground">{t('nav.getSupportHint', 'Helplines and calming tools')}</span>
          </span>
        </NavLink>

        <nav className="mt-4 space-y-4" aria-label={t('nav.menu', 'Menu')}>
          {MENU_GROUPS.map((group) => (
            <div key={group.id}>
              <p className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{t(group.labelKey, group.fallback)}</p>
              <div className="grid grid-cols-2 gap-2">
                {group.items.map(({ to, icon: Icon, labelKey, fallback }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === '/profile'}
                    onClick={close}
                    className={({ isActive }) => cn(
                      'flex min-h-12 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      isActive ? 'bg-primary/10 font-medium text-primary' : 'text-foreground hover:bg-muted',
                    )}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                    <span className="min-w-0 truncate">{t(labelKey, fallback)}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {portals.length > 0 && (
          <div className="mt-4 border-t border-card-border pt-4 space-y-1">
            {portals.map(({ to, label, Icon }) => (
              <NavLink key={to} to={to} onClick={close} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
