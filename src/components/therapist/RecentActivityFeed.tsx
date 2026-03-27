import { useMemo } from 'react';
import { CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Client } from './types';

interface RecentActivityFeedProps {
  clients: Client[];
}

interface ActivityItem {
  id: string;
  icon: React.ReactNode;
  text: string;
  time: Date;
}

export function RecentActivityFeed({ clients }: RecentActivityFeedProps) {
  const activities = useMemo(() => {
    const items: ActivityItem[] = [];

    for (const client of clients) {
      const name = client.profile.nickname || 'Client';

      if (client.lastCheckIn) {
        const date = new Date(client.lastCheckIn.created_at);
        items.push({
          id: `checkin-${client.id}`,
          icon: <CheckCircle className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />,
          text: `${name} completed mood check-in`,
          time: date,
        });
      }

      if (client.hasRiskFlag) {
        items.push({
          id: `risk-${client.id}`,
          icon: <AlertTriangle className="h-3.5 w-3.5 text-destructive" />,
          text: `${name} flagged for risk`,
          time: client.lastCheckIn ? new Date(client.lastCheckIn.created_at) : new Date(),
        });
      }

      if (!client.lastCheckIn) {
        items.push({
          id: `inactive-${client.id}`,
          icon: <Clock className="h-3.5 w-3.5 text-muted-foreground" />,
          text: `${name} has no recent activity`,
          time: new Date(client.invited_at),
        });
      }
    }

    return items.sort((a, b) => b.time.getTime() - a.time.getTime()).slice(0, 5);
  }, [clients]);

  if (activities.length === 0) return null;

  return (
    <section>
      <h2 className="text-sm font-semibold text-foreground mb-3">Recent Activity</h2>
      <div className="rounded-xl border bg-card divide-y">
        {activities.map((item) => (
          <div key={item.id} className="flex items-center gap-3 px-4 py-3">
            {item.icon}
            <span className="text-sm text-foreground flex-1">{item.text}</span>
            <span className="text-[11px] text-muted-foreground shrink-0">
              {formatDistanceToNow(item.time, { addSuffix: true })}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
