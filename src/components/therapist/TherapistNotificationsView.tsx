import { useMemo } from 'react';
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
function groupLabel(created: string) {
  const d = new Date(created);
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  if (differenceInDays(new Date(), d) <= 7) return 'Earlier this week';
  if (differenceInDays(new Date(), d) <= 30) return 'Earlier this month';
  return 'Older';
}

const GROUP_ORDER = ['Today', 'Yesterday', 'Earlier this week', 'Earlier this month', 'Older'];

export function TherapistNotificationsView() {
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
      const label = groupLabel(n.created_at);
      if (!map.has(label)) map.set(label, []);
      map.get(label)!.push(n);
    }
    return GROUP_ORDER.filter((l) => map.has(l)).map((l) => ({ label: l, items: map.get(l)! }));
  }, [notifications]);

  return (
    <div className="p-4 sm:p-6 w-full max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" /> Notifications
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}. Anything needing a reply is in Requests.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={() => markAllRead()}>
            Mark all read
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading…</div>
      ) : groups.length === 0 ? (
        <div className="rounded-2xl border bg-card p-10 text-center">
          <Inbox className="h-8 w-8 mx-auto text-muted-foreground/60 mb-3" />
          <div className="text-sm font-medium text-foreground">Nothing new</div>
          <div className="text-xs text-muted-foreground mt-1">
            Client signals and platform updates show up here.
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g.label}>
              <h2 className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2 px-1">
                {g.label}
              </h2>
               <div className="border-y bg-card divide-y divide-border overflow-hidden">
                {g.items.map((n) => (
                  <div
                    key={n.id}
                    className={`relative px-4 py-3 sm:flex sm:items-start sm:gap-3 ${!n.read_at ? 'bg-primary/[0.03] pl-6' : ''}`}
                  >
                    {!n.read_at && <span className="absolute left-3 top-5 h-2 w-2 rounded-full bg-primary" aria-label="Unread" />}
                    <button
                      type="button"
                      onClick={() => {
                        if (!n.read_at) markRead(n.id);
                        if (n.route) navigate(n.route);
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
                          Mark read
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground" onClick={() => dismiss(n.id)}>
                        Dismiss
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
