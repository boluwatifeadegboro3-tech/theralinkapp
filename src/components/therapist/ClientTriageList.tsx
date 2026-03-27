import { useMemo } from 'react';
import { AlertTriangle, TrendingDown, Clock, ChevronRight } from 'lucide-react';
import { differenceInDays } from 'date-fns';
import type { Client } from './types';

interface TriageItem {
  client: Client;
  reason: string;
  severity: 'critical' | 'warning';
}

interface ClientTriageListProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

export function ClientTriageList({ clients, onSelectClient }: ClientTriageListProps) {
  const triageItems = useMemo(() => {
    const items: TriageItem[] = [];

    for (const client of clients) {
      if (client.hasRiskFlag) {
        items.push({ client, reason: 'Active risk flag', severity: 'critical' });
        continue; // one reason per client for simplicity
      }

      if (client.moodTrend === 'down') {
        items.push({ client, reason: 'Mood declined this week', severity: 'warning' });
        continue;
      }

      if (client.lastCheckIn) {
        const daysSince = differenceInDays(new Date(), new Date(client.lastCheckIn.created_at));
        if (daysSince >= 7) {
          items.push({ client, reason: `No activity ${daysSince} days`, severity: 'warning' });
          continue;
        }
      } else {
        items.push({ client, reason: 'Never checked in', severity: 'warning' });
        continue;
      }

      if (client.engagementLevel === 'low') {
        items.push({ client, reason: 'Low engagement', severity: 'warning' });
      }
    }

    // Critical first, then warning
    return items.sort((a, b) => (a.severity === 'critical' ? -1 : 1) - (b.severity === 'critical' ? -1 : 1));
  }, [clients]);

  if (triageItems.length === 0) return null;

  const displayed = triageItems.slice(0, 5);

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          Needs Attention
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
            <button
              key={item.client.id}
              onClick={() => onSelectClient(item.client)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/50 transition-colors text-left"
            >
              <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
              <span className="text-sm font-medium flex-1 truncate">{name}</span>
              <span className="text-xs text-muted-foreground">{item.reason}</span>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
