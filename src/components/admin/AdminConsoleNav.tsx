import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { LucideIcon } from 'lucide-react';
import { Home, LifeBuoy, MoreHorizontal, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useKeyboardOpen } from '@/hooks/useKeyboardOpen';
import { useSay } from '@/i18n/plain';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { AdminList, AdminRow, adminLabel } from './AdminList';

export type AdminSection =
  | 'today' | 'more' | 'analytics' | 'funnel' | 'insights'
  | 'users' | 'applications' | 'verification' | 'profilechanges' | 'pilot' | 'waitlist' | 'earlyaccess'
  | 'flags' | 'supportTickets' | 'feedback' | 'errors' | 'moderators'
  | 'circles' | 'tracks' | 'agendas' | 'marketplace'
  | 'featureFlags';

export type NeedsYouKey = 'applications' | 'verification' | 'supportTickets' | 'errors' | 'feedback';
export interface NeedsYou {
  counts: Partial<Record<NeedsYouKey, number>>;
  /** When the longest-waiting one arrived. */
  oldest: Partial<Record<NeedsYouKey, string>>;
  loaded: boolean;
  /** Something could not be counted, so "nothing needs you" would be untrue. */
  failed: boolean;
}

/** Licences are a tab inside Applications, so its menu row stands for both. */
const menuKey = (s: AdminSection): AdminSection => (s === 'verification' ? 'applications' : s);
function menuCount(counts: NeedsYou['counts'], key: AdminSection): number {
  return (counts[key as NeedsYouKey] ?? 0) + (key === 'applications' ? counts.verification ?? 0 : 0);
}

interface Item { key: AdminSection; label: string; sub?: string }
interface Group { label: string; items: Item[] }

/** The four places on the phone bar, and the top of the side menu. */
export function useAdminMain(): (Item & { icon: LucideIcon })[] {
  const { t } = useTranslation(['admin', 'common']);
  return [
    { key: 'today', label: t('adminConsole.nav.today', 'Today'), icon: Home },
    { key: 'users', label: t('adminConsole.nav.people', 'People'), icon: Users },
    { key: 'supportTickets', label: t('common:nav.support', 'Support'), icon: LifeBuoy },
    { key: 'more', label: t('common:nav.more', 'More'), icon: MoreHorizontal },
  ];
}

/** Everything under More. */
export function useAdminGroups(): Group[] {
  const { t } = useTranslation('admin');
  const say = useSay();
  return [
    { label: t('adminConsole.nav.growth', 'Growth'), items: [
      { key: 'analytics', label: say('How we are growing') },
      { key: 'funnel', label: say('Where people stop signing up') },
      { key: 'earlyaccess', label: t('adminConsole.nav.earlyAccess', 'Early access') },
    ] },
    { label: say('Therapists'), items: [
      { key: 'applications', label: t('adminConsole.nav.applications', 'Applications') },
      { key: 'profilechanges', label: t('adminConsole.nav.profileChanges', 'Profile changes') },
      { key: 'pilot', label: say('Free access for therapists') },
    ] },
    { label: say('Community'), items: [
      { key: 'circles', label: say('Circles and waiting lists') },
      { key: 'moderators', label: t('adminConsole.nav.moderators', 'Moderators') },
      { key: 'tracks', label: say('Courses') },
    ] },
    { label: say('Care of the app'), items: [
      { key: 'feedback', label: t('adminConsole.nav.feedback', 'Feedback') },
      { key: 'errors', label: t('adminConsole.nav.errors', 'Errors') },
      { key: 'flags', label: say('Safety totals'), sub: say('Counts only, never names') },
      { key: 'featureFlags', label: say('Turn features on or off') },
    ] },
  ];
}

export const ADMIN_SECTIONS: AdminSection[] = [
  'today', 'more', 'analytics', 'funnel', 'insights', 'users', 'applications', 'verification', 'profilechanges', 'pilot',
  'waitlist', 'earlyaccess', 'flags', 'supportTickets', 'feedback', 'errors', 'moderators', 'circles', 'tracks',
  'agendas', 'marketplace', 'featureFlags',
];

/** What is waiting for an admin. A failed count stays unknown, never 0. */
export function useNeedsYou(refreshKey: number): NeedsYou {
  const [state, setState] = useState<NeedsYou>({ counts: {}, oldest: {}, loaded: false, failed: false });
  useEffect(() => {
    let live = true;
    const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    const db = supabase as any;
    const waiting = (table: string, column: string, status: string) =>
      db.from(table).select(column, { count: 'exact' }).eq('status', status).order(column, { ascending: true }).limit(1);
    const head = { count: 'exact', head: true };
    const asked: [NeedsYouKey, string | null, PromiseLike<{ count: number | null; data?: Record<string, string>[] | null; error: unknown }>][] = [
      ['applications', 'submitted_at', waiting('therapist_applications', 'submitted_at', 'pending')],
      ['verification', 'submitted_at', waiting('therapist_credentials', 'submitted_at', 'pending')],
      ['supportTickets', 'updated_at', waiting('support_tickets', 'updated_at', 'open')],
      ['errors', null, db.from('client_errors').select('id', head).gte('created_at', startOfDay.toISOString())],
      ['feedback', null, db.from('user_feedback').select('id', head).gte('created_at', weekAgo)],
    ];
    Promise.all(asked.map(([, , q]) => q)).then((replies) => {
      if (!live) return;
      const next: NeedsYou = { counts: {}, oldest: {}, loaded: true, failed: false };
      replies.forEach((r, i) => {
        const [key, column] = asked[i];
        if (r.error || typeof r.count !== 'number') {
          if (column) next.failed = true;
          return;
        }
        next.counts[key] = r.count;
        const first = column ? r.data?.[0]?.[column] : undefined;
        if (first) next.oldest[key] = first;
      });
      setState(next);
    }).catch(() => { if (live) setState((s) => ({ ...s, loaded: true, failed: true })); });
    return () => { live = false; };
  }, [refreshKey]);
  return state;
}

/** Side menu on computers and tablets. */
export function AdminSideMenu({ active, counts, onSelect }: { active: AdminSection; counts: NeedsYou['counts']; onSelect: (s: AdminSection) => void }) {
  const { t } = useTranslation('admin');
  const main = useAdminMain().filter((i) => i.key !== 'more');
  const groups = useAdminGroups();
  const row = ({ key, label }: Item) => {
    const n = menuCount(counts, key);
    const on = menuKey(active) === key;
    return (
      <li key={key}>
        <button
          type="button"
          aria-current={on ? 'page' : undefined}
          onClick={() => onSelect(key)}
          className={`flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[15px] ${on ? 'bg-forest text-forest-foreground' : 'text-foreground hover:bg-muted/50'}`}
        >
          <span className="min-w-0 flex-1">{label}</span>
          {n > 0 && !on && <span className="shrink-0 text-[14px] font-semibold tabular-nums text-forest dark:text-foreground">{n}</span>}
        </button>
      </li>
    );
  };
  return (
    <nav aria-label={t('adminConsole.menuLabel', 'Admin sections')} className="sticky top-24 space-y-7">
      <ul className="space-y-0.5">{main.map(row)}</ul>
      {groups.map((g) => (
        <div key={g.label}>
          <h2 className="mb-1.5 px-3 font-sans text-[14px] font-normal text-muted-foreground">{g.label}</h2>
          <ul className="space-y-0.5">{g.items.map(row)}</ul>
        </div>
      ))}
    </nav>
  );
}

/** The More page on phones. */
export function AdminMore({ counts, onSelect }: { counts: NeedsYou['counts']; onSelect: (s: AdminSection) => void }) {
  const groups = useAdminGroups();
  return (
    <div className="space-y-9">
      {groups.map((g) => (
        <section key={g.label}>
          <h2 className={adminLabel}>{g.label}</h2>
          <AdminList>
            {g.items.map(({ key, label, sub }) => (
              <AdminRow key={key} title={label} sub={sub} value={menuCount(counts, key) || undefined} onClick={() => onSelect(key)} />
            ))}
          </AdminList>
        </section>
      ))}
    </div>
  );
}

/** Phone bar: four places, in words an admin would use. */
export function AdminBottomBar({ active, onSelect }: { active: AdminSection; onSelect: (s: AdminSection) => void }) {
  const { t } = useTranslation('admin');
  const main = useAdminMain();
  const keyboardOpen = useKeyboardOpen();
  if (keyboardOpen) return null;
  const on = main.some((i) => i.key === active) ? active : 'more';
  return createPortal(
    <nav
      aria-label={t('adminConsole.menuLabel', 'Admin sections')}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-card-border bg-card/95 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto flex max-w-md items-stretch py-1.5">
        {main.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            aria-current={on === key ? 'page' : undefined}
            onClick={() => onSelect(key)}
            className={`flex min-h-[56px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${on === key ? 'font-semibold text-forest dark:text-foreground' : 'text-muted-foreground'}`}
          >
            <Icon className="h-5 w-5" strokeWidth={on === key ? 2 : 1.6} aria-hidden="true" />
            <span className="max-w-full truncate text-[12px]">{label}</span>
          </button>
        ))}
      </div>
    </nav>,
    document.body,
  );
}

/** Greeting, then only what is really waiting. */
export function NeedsYouList({ needs, onSelect }: { needs: NeedsYou; onSelect: (s: AdminSection) => void }) {
  const { t } = useTranslation(['therapist', 'common', 'admin']);
  const say = useSay();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('therapistLayout.goodMorning', 'Good morning') : hour < 18 ? t('therapistLayout.goodAfternoon', 'Good afternoon') : t('therapistLayout.goodEvening', 'Good evening');
  const rows: { key: NeedsYouKey; title: string; action: string }[] = [
    { key: 'applications', title: t('admin:adminConsole.nav.applications', 'Applications'), action: say('Review') },
    { key: 'verification', title: say('Licences'), action: say('Check') },
    { key: 'supportTickets', title: say('Messages to Support'), action: t('common:notificationsPage.actions.reply', 'Reply') },
  ];
  const waiting = rows.filter((r) => needs.counts[r.key]);
  const total = waiting.reduce((n, r) => n + (needs.counts[r.key] ?? 0), 0);
  const line = !needs.loaded ? ''
    : needs.failed ? say('Some of what is waiting could not be checked. Try refresh.')
    : total === 0 ? say('Nothing needs you right now.')
    : say('Waiting for you: {{number}}', { number: total });
  return (
    <section aria-labelledby="admin-greeting">
      <h1 id="admin-greeting" className="font-display text-[36px] font-normal leading-tight text-foreground">{greeting}</h1>
      <p role="status" className="mt-2 min-h-6 text-[17px] text-muted-foreground">{line}</p>
      {waiting.length > 0 && (
        <div className="mt-6">
          <AdminList>
            {waiting.map(({ key, title, action }) => (
              <AdminRow
                key={key}
                title={`${title}: ${needs.counts[key]}`}
                sub={needs.oldest[key] ? say('Oldest: {{when}}', { when: formatDistanceToNow(new Date(needs.oldest[key]!), { addSuffix: true }) }) : undefined}
                value={action}
                onClick={() => onSelect(key)}
              />
            ))}
          </AdminList>
        </div>
      )}
    </section>
  );
}
