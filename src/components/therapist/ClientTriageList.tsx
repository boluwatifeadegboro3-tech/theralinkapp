import { useMemo } from 'react';
import { AlertTriangle, MessageCircle } from 'lucide-react';
import { differenceInDays } from 'date-fns';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { Button } from '@/components/ui/button';
import type { Client } from './types';

interface TriageItem {
  client: Client;
  reason: string;
  lastActivity: string;
  severity: 'critical' | 'warning';
  statusTag: string;
  statusColor: string;
}

interface ClientTriageListProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
  onChat?: (client: Client) => void;
}

export function ClientTriageList({ clients, onSelectClient, onChat }: ClientTriageListProps) {
  const triageItems = useMemo(() => {
    const items: TriageItem[] = [];

    const getLastActivity = (client: Client) =>
      client.lastCheckIn
        ? formatDistanceToNow(new Date(client.lastCheckIn.created_at), { addSuffix: true })
        : 'Never';

    for (const client of clients) {
      // External clients (no platform account) cannot check in — never surface
      // them as "Disconnected / Never checked in".
      if ((client as any).is_external) continue;

      // Newly connected (< 7 days) clients get grace time. Only surface immediately
      // if there's an active risk flag.
      const connectedAt = (client as any).connected_at ? new Date((client as any).connected_at) : null;
      const daysConnected = connectedAt ? differenceInDays(new Date(), connectedAt) : 999;

      if (client.hasRiskFlag) {
        items.push({ client, reason: 'High distress check in', lastActivity: getLastActivity(client), severity: 'critical', statusTag: 'At Risk', statusColor: 'bg-destructive/10 text-destructive' });
        continue;
      }

      if (daysConnected < 7) continue;

      if (client.moodTrend === 'down') {
        items.push({ client, reason: 'Mood dropped this week', lastActivity: getLastActivity(client), severity: 'warning', statusTag: 'Low', statusColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' });
        continue;
      }

      if (client.lastCheckIn) {
        const daysSince = differenceInDays(new Date(), new Date(client.lastCheckIn.created_at));
        if (daysSince >= 7) {
          items.push({ client, reason: `No activity ${daysSince} days`, lastActivity: getLastActivity(client), severity: 'warning', statusTag: 'Inactive', statusColor: 'bg-muted text-muted-foreground' });
          continue;
        }
      } else {
        items.push({ client, reason: 'Never checked in', lastActivity: 'Never', severity: 'warning', statusTag: 'Inactive', statusColor: 'bg-muted text-muted-foreground' });
        continue;
      }

      if (client.engagementLevel === 'low') {
        items.push({ client, reason: 'Low engagement', lastActivity: getLastActivity(client), severity: 'warning', statusTag: 'Low', statusColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' });
      }
    }

    return items.sort((a, b) => (a.severity === 'critical' ? -1 : 1) - (b.severity === 'critical' ? -1 : 1));
  }, [clients]);

  if (triageItems.length === 0) return null;

  const displayed = triageItems.slice(0, 5);

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          Requiring Attention
        </h2>
        {triageItems.length > 5 && (
          <span className="text-xs text-muted-foreground">+{triageItems.length - 5} more</span>
        )}
      </div>

      <div className="rounded-2xl border bg-card divide-y">
        {displayed.map((item) => {
          const name = item.client.profile.nickname || 'Client';
          const initials = name.slice(0, 2).toUpperCase();

          return (
            <div
              key={item.client.id}
              className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/30 transition-colors cursor-pointer"
              onClick={() => onSelectClient(item.client)}
            >
              {/* Avatar */}
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-primary">{initials}</span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium truncate">{name}</p>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${item.statusColor}`}>
                    {item.statusTag}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{item.reason} · Last activity {item.lastActivity}</p>
              </div>

              <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                {onChat && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full"
                    onClick={() => onChat(item.client)}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs h-7 rounded-full"
                  onClick={() => onSelectClient(item.client)}
                >
                  View
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
