import { useMemo } from 'react';
import { AlertTriangle, MessageCircle } from 'lucide-react';
import { differenceInDays, formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import type { Client } from './types';

interface TriageItem {
  client: Client;
  reason: string;
  lastActivity: string;
  severity: 'critical' | 'warning';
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
      if (client.hasRiskFlag) {
        items.push({ client, reason: 'High distress check-in', lastActivity: getLastActivity(client), severity: 'critical' });
        continue;
      }

      if (client.moodTrend === 'down') {
        items.push({ client, reason: 'Mood dropped this week', lastActivity: getLastActivity(client), severity: 'warning' });
        continue;
      }

      if (client.lastCheckIn) {
        const daysSince = differenceInDays(new Date(), new Date(client.lastCheckIn.created_at));
        if (daysSince >= 7) {
          items.push({ client, reason: `No activity ${daysSince} days`, lastActivity: getLastActivity(client), severity: 'warning' });
          continue;
        }
      } else {
        items.push({ client, reason: 'Never checked in', lastActivity: 'Never', severity: 'warning' });
        continue;
      }

      if (client.engagementLevel === 'low') {
        items.push({ client, reason: 'Low engagement', lastActivity: getLastActivity(client), severity: 'warning' });
      }
    }

    return items.sort((a, b) => (a.severity === 'critical' ? -1 : 1) - (b.severity === 'critical' ? -1 : 1));
  }, [clients]);

  if (triageItems.length === 0) return null;

  const displayed = triageItems.slice(0, 5);

  return (
    <section className="rounded-xl bg-amber-50/50 dark:bg-amber-950/20 p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          Clients Needing Attention
        </h2>
        {triageItems.length > 5 && (
          <span className="text-xs text-muted-foreground">+{triageItems.length - 5} more</span>
        )}
      </div>

      <div className="rounded-xl border bg-card divide-y">
        {displayed.map((item) => {
          const name = item.client.profile.nickname || 'Client';
          const dotColor = item.severity === 'critical' ? 'bg-destructive' : 'bg-amber-500';

          return (
            <div
              key={item.client.id}
              className="flex items-center gap-3 px-4 py-3"
            >
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotColor}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.reason} · Last activity {item.lastActivity}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {onChat && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onChat(item.client)}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs h-7 rounded-lg"
                  onClick={() => onSelectClient(item.client)}
                >
                  View client
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
