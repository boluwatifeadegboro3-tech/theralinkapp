import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Bell, ChevronDown, ChevronRight, Check, X, Inbox } from 'lucide-react';
import { useNotifications, type NotificationRow } from '@/hooks/useNotifications';
import { Button } from '@/components/ui/button';

/**
 * Therapist Notifications view.
 * Groups notifications by client (falls back to kind), foldable cards, mark-read + dismiss.
 * Reuses design tokens; no new visual language.
 */
export function TherapistNotificationsView() {
  const navigate = useNavigate();
  const { notifications, isLoading, unreadCount, markRead, markAllRead, dismiss } = useNotifications();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const groups = useMemo(() => {
    const map = new Map<string, { key: string; label: string; items: NotificationRow[] }>();
    for (const n of notifications) {
      const clientId = (n.data && typeof n.data === 'object' ? (n.data as any).client_id ?? (n.data as any).clientId : null) as string | null;
      const groupKey = clientId ?? n.kind ?? 'other';
      const label = clientId
        ? ((n.data as any)?.client_name ?? (n.data as any)?.clientName ?? 'Client update')
        : humanizeKind(n.kind);
      if (!map.has(groupKey)) map.set(groupKey, { key: groupKey, label, items: [] });
      map.get(groupKey)!.items.push(n);
    }
    return Array.from(map.values());
  }, [notifications]);

  const toggle = (k: string) => setOpenGroups((s) => ({ ...s, [k]: !(s[k] ?? true) }));

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto w-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" /> Notifications
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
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
          <div className="text-sm font-medium text-foreground">No notifications</div>
          <div className="text-xs text-muted-foreground mt-1">You'll see client signals and platform updates here.</div>
        </div>
      ) : (
        <div className="space-y-3">
          {groups.map((g) => {
            const isOpen = openGroups[g.key] ?? true;
            const unread = g.items.filter((i) => !i.read_at).length;
            return (
              <div key={g.key} className="rounded-2xl border bg-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggle(g.key)}
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-accent/40 transition-colors text-left"
                >
                  <div className="flex items-center gap-2">
                    {isOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                    <span className="text-sm font-medium text-foreground">{g.label}</span>
                    {unread > 0 && (
                      <span className="text-[10px] rounded-full bg-primary/10 text-primary px-2 py-0.5 font-medium">{unread} new</span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">{g.items.length}</span>
                </button>
                {isOpen && (
                  <div className="divide-y divide-border">
                    {g.items.map((n) => (
                      <div key={n.id} className={`px-4 py-3 flex items-start gap-3 ${!n.read_at ? 'bg-primary/[0.03]' : ''}`}>
                        <button
                          type="button"
                          onClick={() => {
                            if (!n.read_at) markRead(n.id);
                            if (n.route) navigate(n.route);
                          }}
                          className="flex-1 text-left"
                        >
                          <div className="text-sm font-medium text-foreground">{n.title}</div>
                          {n.body && <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.body}</div>}
                          <div className="text-[11px] text-muted-foreground/70 mt-1">
                            {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                          </div>
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          {!n.read_at && (
                            <button
                              type="button"
                              onClick={() => markRead(n.id)}
                              className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground"
                              aria-label="Mark as read"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => dismiss(n.id)}
                            className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground"
                            aria-label="Dismiss"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function humanizeKind(kind: string | null | undefined) {
  if (!kind) return 'Notifications';
  return kind
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
