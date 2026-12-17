import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { LucideIcon } from 'lucide-react';
import {
  Activity, AlertTriangle, BadgeCheck, BarChart3, Bug, ChevronRight, ClipboardList, FileSignature, Filter,
  Home, KeyRound, LifeBuoy, ListChecks, MessageSquare, Route, ShieldAlert, Store, ToggleRight, UserCog,
  UserPen, Users, UsersRound, Hourglass, Sprout,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

export type AdminSection =
  | 'today' | 'analytics' | 'funnel' | 'insights'
  | 'users' | 'applications' | 'verification' | 'profilechanges' | 'pilot' | 'waitlist' | 'earlyaccess'
  | 'flags' | 'supportTickets' | 'feedback' | 'errors' | 'moderators'
  | 'circles' | 'tracks' | 'agendas' | 'marketplace'
  | 'featureFlags';

export type NeedsYouKey = 'applications' | 'verification' | 'supportTickets' | 'errors' | 'feedback' | 'flags';
export type NeedsYouCounts = Partial<Record<NeedsYouKey, number>>;

interface Item { key: AdminSection; label: string; icon: LucideIcon }
interface Group { label: string; items: Item[] }

export function useAdminGroups(): Group[] {
  const { t } = useTranslation('admin');
  const l = (k: string, d: string) => t(`adminConsole.nav.${k}`, d);
  return [
    { label: l('overview', 'Overview'), items: [
      { key: 'today', label: l('today', 'Today'), icon: Home },
      { key: 'analytics', label: l('growth', 'Growth'), icon: BarChart3 },
      { key: 'funnel', label: l('funnel', 'Sign-up funnel'), icon: Filter },
      { key: 'insights', label: l('whoUses', 'Who uses it'), icon: Activity },
    ] },
    { label: l('people', 'People'), items: [
      { key: 'users', label: l('users', 'Users'), icon: Users },
      { key: 'applications', label: l('applications', 'Applications'), icon: FileSignature },
      { key: 'verification', label: l('verifications', 'Verifications'), icon: BadgeCheck },
      { key: 'profilechanges', label: l('profileChanges', 'Profile changes'), icon: UserPen },
      { key: 'pilot', label: l('pilot', 'Pilot access'), icon: KeyRound },
      { key: 'waitlist', label: l('waitlist', 'Waitlist'), icon: Hourglass },
      { key: 'earlyaccess', label: l('earlyAccess', 'Early access'), icon: Sprout },
    ] },
    { label: l('safety', 'Safety and support'), items: [
      { key: 'flags', label: l('riskFlags', 'Risk flags'), icon: ShieldAlert },
      { key: 'supportTickets', label: l('supportTickets', 'Support tickets'), icon: LifeBuoy },
      { key: 'feedback', label: l('feedback', 'Feedback'), icon: MessageSquare },
      { key: 'errors', label: l('errors', 'Errors'), icon: Bug },
      { key: 'moderators', label: l('moderators', 'Moderators'), icon: UserCog },
    ] },
    { label: l('content', 'Content'), items: [
      { key: 'circles', label: l('circles', 'Circles'), icon: UsersRound },
      { key: 'tracks', label: l('tracks', 'Tracks'), icon: Route },
      { key: 'agendas', label: l('agendas', 'Agendas'), icon: ClipboardList },
      { key: 'marketplace', label: l('listings', 'Listings'), icon: Store },
    ] },
    { label: l('system', 'System'), items: [
      { key: 'featureFlags', label: l('featureSwitches', 'Feature switches'), icon: ToggleRight },
    ] },
  ];
}

export const ADMIN_SECTIONS: AdminSection[] = [
  'today', 'analytics', 'funnel', 'insights', 'users', 'applications', 'verification', 'profilechanges', 'pilot',
  'waitlist', 'earlyaccess', 'flags', 'supportTickets', 'feedback', 'errors', 'moderators', 'circles', 'tracks',
  'agendas', 'marketplace', 'featureFlags',
];

/** Counts for the "Needs you" cards. A failed count stays unknown, never 0. */
export function useNeedsYouCounts(unresolvedFlags: number, refreshKey: number): NeedsYouCounts {
  const [counts, setCounts] = useState<NeedsYouCounts>({});
  useEffect(() => {
    let live = true;
    const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    const db = supabase as any;
    const head = { count: 'exact', head: true };
    Promise.all([
      db.from('therapist_applications').select('id', head).eq('status', 'pending'),
      db.from('therapist_credentials').select('id', head).eq('status', 'pending'),
      db.from('support_tickets').select('id', head).eq('status', 'open'),
      db.from('client_errors').select('id', head).gte('created_at', startOfDay.toISOString()),
      db.from('user_feedback').select('id', head).gte('created_at', weekAgo),
    ]).then((res: { count: number | null; error: unknown }[]) => {
      if (!live) return;
      const keys: NeedsYouKey[] = ['applications', 'verification', 'supportTickets', 'errors', 'feedback'];
      const next: NeedsYouCounts = {};
      res.forEach((r, i) => { if (!r.error && typeof r.count === 'number') next[keys[i]] = r.count; });
      setCounts(next);
    }).catch(() => undefined);
    return () => { live = false; };
  }, [refreshKey]);
  return { ...counts, flags: unresolvedFlags };
}

function Badge({ n }: { n?: number }) {
  if (!n) return null;
  return <span className="ml-auto min-w-6 rounded-full bg-forest px-2 py-0.5 text-center text-[11.5px] font-semibold tabular-nums text-forest-foreground">{n > 99 ? '99+' : n}</span>;
}

/** Grouped side menu on computers and tablets. */
export function AdminSideMenu({ active, counts, onSelect }: { active: AdminSection; counts: NeedsYouCounts; onSelect: (s: AdminSection) => void }) {
  const { t } = useTranslation('admin');
  const groups = useAdminGroups();
  return (
    <nav aria-label={t('adminConsole.menuLabel', 'Admin sections')} className="sticky top-20 space-y-5">
      {groups.map((g) => (
        <div key={g.label}>
          <h2 className="mb-1.5 px-3 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{g.label}</h2>
          <ul className="space-y-0.5">
            {g.items.map(({ key, label, icon: Icon }) => (
              <li key={key}>
                <button
                  type="button"
                  aria-current={active === key ? 'page' : undefined}
                  onClick={() => onSelect(key)}
                  className={`flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[14px] ${active === key ? 'bg-forest text-forest-foreground' : 'text-foreground hover:bg-muted/50'}`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                  {active !== key && <Badge n={counts[key as NeedsYouKey]} />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Phone: the same groups as tappable lists, shown on the Today page. */
export function AdminGroupedList({ counts, onSelect }: { counts: NeedsYouCounts; onSelect: (s: AdminSection) => void }) {
  const groups = useAdminGroups();
  return (
    <div className="space-y-5">
      {groups.map((g) => {
        const items = g.items.filter((i) => i.key !== 'today');
        return (
          <section key={g.label}>
            <h2 className="mb-2 px-1 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{g.label}</h2>
            <ul className="divide-y divide-border/60 rounded-[20px] border border-border/70 bg-card">
              {items.map(({ key, label, icon: Icon }) => (
                <li key={key}>
                  <button type="button" onClick={() => onSelect(key)} className="flex min-h-12 w-full items-center gap-3 px-4 text-left text-[15px] text-foreground">
                    <Icon className="h-[18px] w-[18px] shrink-0 text-forest" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                    <Badge n={counts[key as NeedsYouKey]} />
                    <ChevronRight className={`h-4 w-4 shrink-0 text-muted-foreground ${counts[key as NeedsYouKey] ? '' : 'ml-auto'}`} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** "Needs you" cards: what is waiting on an admin, each opening its section. */
export function NeedsYouCards({ counts, onSelect }: { counts: NeedsYouCounts; onSelect: (s: AdminSection) => void }) {
  const { t } = useTranslation('admin');
  const cards: { key: NeedsYouKey; label: string; icon: LucideIcon }[] = [
    { key: 'applications', label: t('adminConsole.needs.applications', 'Applications to review'), icon: FileSignature },
    { key: 'verification', label: t('adminConsole.needs.verification', 'Licences to verify'), icon: BadgeCheck },
    { key: 'supportTickets', label: t('adminConsole.needs.supportTickets', 'Support tickets open'), icon: LifeBuoy },
    { key: 'flags', label: t('adminConsole.needs.flags', 'Risk flags open'), icon: AlertTriangle },
    { key: 'errors', label: t('adminConsole.needs.errors', 'New errors today'), icon: Bug },
    { key: 'feedback', label: t('adminConsole.needs.feedback', 'Feedback this week'), icon: ListChecks },
  ];
  return (
    <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
      {cards.map(({ key, label, icon: Icon }) => {
        const n = counts[key];
        const waiting = !!n;
        return (
          <li key={key}>
            <button
              type="button"
              onClick={() => onSelect(key)}
              className={`flex h-full w-full flex-col items-start rounded-[20px] border p-4 text-left ${waiting ? 'border-forest/40 bg-sage-pale' : 'border-border/70 bg-card'}`}
            >
              <Icon className={`h-[18px] w-[18px] ${waiting ? 'text-forest' : 'text-muted-foreground'}`} aria-hidden="true" />
              <span className="mt-2 font-display text-[28px] leading-none tabular-nums text-foreground">{n ?? '–'}</span>
              <span className="mt-1.5 text-[13px] text-muted-foreground">{label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
