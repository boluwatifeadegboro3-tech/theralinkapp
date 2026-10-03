import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { isToday, isYesterday, differenceInDays } from 'date-fns';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { Bell, Inbox } from 'lucide-react';
import { useNotifications, type NotificationRow } from '@/hooks/useNotifications';
import { Button } from '@/components/ui/button';

/**
 * Therapist Notifications view.
 * Requests (connection + session) live in the Requests tab, so this list only
 * shows things that don't need a decision. Grouped by recency, no duplicates,
 * and actions are plainly labelled rather than bare tick/cross icons.
 */
function groupKey(created: string): 'today' | 'yesterday' | 'thisWeek' | 'thisMonth' | 'older' {
  const d = new Date(created);
  if (isToday(d)) return 'today';
  if (isYesterday(d)) return 'yesterday';
  if (differenceInDays(new Date(), d) <= 7) return 'thisWeek';
  if (differenceInDays(new Date(), d) <= 30) return 'thisMonth';
  return 'older';
}

const GROUP_ORDER: Array<'today' | 'yesterday' | 'thisWeek' | 'thisMonth' | 'older'> = [
  'today', 'yesterday', 'thisWeek', 'thisMonth', 'older',
];

// Deterministic fallback routes so every kind lands somewhere concrete, even
// when a notification's own `route` is null — previously a null route meant
// the tap was a silent no-op (mirrors the fallback already used by the
// client-facing Notifications.tsx).
const FALLBACK_ROUTE: Record<string, string> = {
  session_request: '/therapist?tab=requests',
  session_request_accepted: '/therapist?tab=requests',
  session_request_declined: '/therapist?tab=requests',
  client_connected: '/therapist?tab=clients',
  connection_accepted: '/therapist?tab=clients',
  therapist_message: '/therapist?tab=messages',
  client_message: '/therapist?tab=messages',
  shared_entry: '/therapist?tab=clients',
  discoverability_decision: '/therapist?tab=settings',
  therapist_invitation: '/therapist?tab=settings',
  system_update: '/therapist?tab=settings',
};

const routeFor = (n: NotificationRow) => n.route || FALLBACK_ROUTE[n.kind] || '/therapist';

export function TherapistNotificationsView() {
  const { t } = useTranslation('therapist');
  const navigate = useNavigate();
  const { notifications, isLoading, unreadCount, markRead, markAllRead, dismiss } = useNotifications();

  const groups = useMemo(() => {
    // De-duplicate: the same title + body within the same minute only shows once.
    const seen = new Set<string>();
    const unique: NotificationRow[] = [];
    for (const n of notifications) {
      const key = `${n.title}|${n.body ?? ''}|${n.created_at.slice(0, 16)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push(n);
    }

    const map = new Map<string, NotificationRow[]>();
    for (const n of unique) {
      const label = groupKey(n.created_at);
      if (!map.has(label)) map.set(label, []);
      map.get(label)!.push(n);
    }
    return GROUP_ORDER.filter((l) => map.has(l)).map((l) => ({ key: l, items: map.get(l)! }));
  }, [notifications]);

  return (
    <div className="p-4 sm:p-6 w-full max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" /> {t('therapistNotificationsView.title')}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {unreadCount > 0
              ? t('therapistNotificationsView.subtitleUnread', { count: unreadCount })
              : t('therapistNotificationsView.subtitleCaughtUp')}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={() => markAllRead()}>
            {t('therapistNotificationsView.markAllRead')}
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="text-sm text-muted-foreground">{t('therapistNotificationsView.loading')}</div>
      ) : groups.length === 0 ? (
        <div className="rounded-2xl border bg-card p-10 text-center">
          <Inbox className="h-8 w-8 mx-auto text-muted-foreground/60 mb-3" />
          <div className="text-sm font-medium text-foreground">{t('therapistNotificationsView.emptyTitle')}</div>
          <div className="text-xs text-muted-foreground mt-1">
            {t('therapistNotificationsView.emptyDesc')}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g.key}>
              <h2 className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2 px-1">
                {t(`therapistNotificationsView.groups.${g.key}`)}
              </h2>
               <div className="border-y bg-card divide-y divide-border overflow-hidden">
                {g.items.map((n) => (
                  <div
                    key={n.id}
                    className={`relative px-4 py-3 sm:flex sm:items-start sm:gap-3 ${!n.read_at ? 'bg-primary/[0.03] pl-6' : ''}`}
                  >
                    {!n.read_at && <span className="absolute left-3 top-5 h-2 w-2 rounded-full bg-primary" aria-hidden="true" />}
                    <button
                      type="button"
                      onClick={() => {
                        if (!n.read_at) markRead(n.id);
                        navigate(routeFor(n));
                      }}
                      className="flex-1 text-left block w-full"
                    >
                      <div className="text-sm font-medium text-foreground">{n.title}</div>
                      {n.body && <div className="text-xs text-muted-foreground mt-0.5">{n.body}</div>}
                      <div className="text-[11px] text-muted-foreground/70 mt-1">
                        {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                      </div>
                    </button>
                    <div className="flex items-center gap-2 shrink-0 mt-2 sm:mt-0">
                      {!n.read_at && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => markRead(n.id)}>
                          {t('therapistNotificationsView.markRead')}
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground" onClick={() => dismiss(n.id)}>
                        {t('therapistNotificationsView.dismiss')}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
