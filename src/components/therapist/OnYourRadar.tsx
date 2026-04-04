import { useMemo } from 'react';
import { Eye } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Client } from './types';

interface RadarItem {
  clientName: string;
  event: string;
  timeAgo: string;
  tags: { label: string; variant: 'destructive' | 'warning' | 'info' | 'success' }[];
}

const tagColors = {
  destructive: 'bg-destructive/10 text-destructive',
  warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  info: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  success: 'bg-green-500/10 text-green-600 dark:text-green-400',
};

export function OnYourRadar({ clients }: { clients: Client[] }) {
  const items = useMemo(() => {
    const radar: RadarItem[] = [];

    for (const c of clients) {
      const name = c.profile.nickname || 'Client';
      const tags: RadarItem['tags'] = [];
      let event = '';

      if (c.hasRiskFlag) {
        event = 'High distress check-in';
        tags.push({ label: 'Risk Flag', variant: 'destructive' });
      } else if (c.moodTrend === 'down') {
        event = 'Mood declining';
        tags.push({ label: 'Low Mood', variant: 'warning' });
      } else if (c.engagementLevel === 'low') {
        event = 'Low engagement detected';
        tags.push({ label: 'Disengaged', variant: 'warning' });
      } else if (c.moodTrend === 'up') {
        event = 'Mood improving';
        tags.push({ label: 'Improving', variant: 'success' });
      } else {
        continue; // nothing notable
      }

      if (c.pendingAssignments && c.pendingAssignments > 0 && c.assignmentCount && c.assignmentCount > 0) {
        const done = c.assignmentCount - c.pendingAssignments;
        if (done === 0) tags.push({ label: 'Skipped Homework', variant: 'warning' });
      }

      const timeAgo = c.lastCheckIn
        ? formatDistanceToNow(new Date(c.lastCheckIn.created_at), { addSuffix: true })
        : 'No activity';

      radar.push({ clientName: name, event, timeAgo, tags });
    }

    return radar.slice(0, 6);
  }, [clients]);

  if (items.length === 0) return null;

  return (
    <div className="rounded-2xl border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Eye className="h-4 w-4 text-primary" />
        On Your Radar
      </h3>

      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={i} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-foreground">{item.clientName}</p>
              <span className="text-[10px] text-muted-foreground">{item.timeAgo}</span>
            </div>
            <p className="text-xs text-muted-foreground">{item.event}</p>
            <div className="flex flex-wrap gap-1">
              {item.tags.map((tag, j) => (
                <span key={j} className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${tagColors[tag.variant]}`}>
                  {tag.label}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
