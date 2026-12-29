import { useEffect } from 'react';
import { NavLink, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Shield, Stethoscope, Building2, UserPlus, LogOut, ChevronRight, Lock } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { MENU_GROUPS } from './clientNav';
import { usePausedAreas } from '@/hooks/usePausedAreas';
import { useSay } from '@/i18n/plain';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Bottom sheet on phones, side panel from the rail on tablets. */
  side?: 'bottom' | 'left';
  /** Primary items already visible in the bar that opened this drawer. */
  hidePrimary?: string[];
}

const MENU_RETURN_KEY = 'theralink:menu_return';

/** One menu for everything that isn't on the phone bar or tablet rail. */
export function ClientMenuDrawer({ open, onOpenChange, side = 'bottom', hidePrimary = [] }: Props) {
  const { t } = useTranslation('common');
  const { userRole, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const say = useSay();
  // A part an admin has paused stays in its place, faded with a padlock; its screen shows the notice.
  const { isMarkedPaused } = usePausedAreas();
  const pausedLabel = (name: string) => say('{{name}}, paused for now', { name });
  const trail = (paused: boolean) => (paused
    ? <Lock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
    : <ChevronRight className="h-4 w-4 text-muted-foreground/60" aria-hidden="true" />);
  const close = () => onOpenChange(false);
  const location = useLocation();
  const navType = useNavigationType();
  // Opening a page from the menu, then going back, reopens the menu.
  const openFromMenu = () => {
    try { sessionStorage.setItem(MENU_RETURN_KEY, JSON.stringify({ origin: location.pathname, side, visited: false, at: Date.now() })); } catch { /* storage unavailable */ }
    close();
  };
  useEffect(() => {
    let state: { origin: string; side: string; visited: boolean; at: number } | null;
    try { state = JSON.parse(sessionStorage.getItem(MENU_RETURN_KEY) || 'null'); } catch { state = null; }
    if (!state || state.side !== side) return;
    if (Date.now() - state.at > 30 * 60 * 1000) { sessionStorage.removeItem(MENU_RETURN_KEY); return; }
    if (location.pathname !== state.origin) {
      if (!state.visited) sessionStorage.setItem(MENU_RETURN_KEY, JSON.stringify({ ...state, visited: true }));
      return;
    }
    if (!state.visited) return;
    sessionStorage.removeItem(MENU_RETURN_KEY);
    if (navType !== 'PUSH') onOpenChange(true);
  }, [location.pathname, navType, side, onOpenChange]);

  const portals: { to: string; label: string; Icon: typeof Shield }[] = [];
  if (userRole === 'therapist' || userRole === 'admin') portals.push({ to: '/therapist', label: t('nav.therapistConsole', 'Therapist console'), Icon: Stethoscope });
  if (userRole === 'admin') portals.push({ to: '/admin', label: t('nav.admin', 'Admin'), Icon: Shield });
  if (userRole === 'moderator' || userRole === 'admin') portals.push({ to: '/moderator', label: t('nav.moderation', 'Moderation'), Icon: Shield });
  if (profile?.organization_id) portals.push({ to: '/enterprise', label: t('nav.org', 'Org'), Icon: Building2 });
  if (userRole !== 'therapist' && userRole !== 'admin') portals.push({ to: '/become-therapist', label: t('nav.applyTherapist', 'Become a therapist'), Icon: UserPlus });
  const groups = MENU_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => !hidePrimary.includes(i.to)) })).filter((g) => g.items.length > 0);
  const row = 'group flex min-h-[52px] items-center gap-3.5 px-4 text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring';
  const chip = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary';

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

        <nav className="mt-5 space-y-5" aria-label={t('nav.menu', 'Menu')}>
          {groups.map((group) => (
            <section key={group.id}>
              <h3 className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{t(group.labelKey, group.fallback)}</h3>
              <div className="overflow-hidden rounded-2xl border border-card-border bg-card divide-y divide-card-border">
                {group.items.map(({ to, icon: Icon, labelKey, fallback }) => {
                  const paused = isMarkedPaused(to);
                  return (
                    <NavLink
                      key={to}
                      to={to}
                      end={to === '/profile'}
                      onClick={openFromMenu}
                      data-paused={paused || undefined}
                      aria-label={paused ? pausedLabel(t(labelKey, fallback)) : undefined}
                      className={({ isActive }) => cn(row, paused ? 'text-muted-foreground hover:bg-muted/60' : isActive ? 'bg-primary/5 font-medium text-primary' : 'text-foreground hover:bg-muted/60')}
                    >
                      <span className={cn(chip, paused && 'opacity-50 grayscale')}><Icon className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" /></span>
                      <span className="min-w-0 flex-1 truncate">{t(labelKey, fallback)}</span>
                      {trail(paused)}
                    </NavLink>
                  );
                })}
              </div>
            </section>
          ))}

          <section>
            <h3 className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{t('nav.group.account', 'Account')}</h3>
            <div className="overflow-hidden rounded-2xl border border-card-border bg-card divide-y divide-card-border">
              {portals.map(({ to, label, Icon }) => {
                const paused = isMarkedPaused(to);
                return (
                  <NavLink key={to} to={to} onClick={openFromMenu} data-paused={paused || undefined} aria-label={paused ? pausedLabel(label) : undefined} className={cn(row, 'hover:bg-muted/60', paused ? 'text-muted-foreground' : 'text-foreground')}>
                    <span className={cn(chip, paused && 'opacity-50 grayscale')}><Icon className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1 truncate">{label}</span>
                    {trail(paused)}
                  </NavLink>
                );
              })}
              <button type="button" onClick={async () => { close(); await signOut(); navigate('/'); }} className={cn(row, 'w-full text-left text-foreground hover:bg-muted/60')}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground"><LogOut className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" /></span>
                <span className="flex-1">{t('dashboardHeader.signOut', 'Sign out')}</span>
              </button>
            </div>
          </section>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
