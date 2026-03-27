import { useMemo } from 'react';
import { AlertTriangle, TrendingDown, Clock, ClipboardList } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { differenceInDays } from 'date-fns';
import type { Client } from './types';

interface TriageItem {
  client: Client;
  reasons: { label: string; icon: React.ReactNode; severity: 'critical' | 'warning' | 'info' }[];
  priority: number;
}

interface ClientTriageListProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

export function ClientTriageList({ clients, onSelectClient }: ClientTriageListProps) {
  const triageItems = useMemo(() => {
    const items: TriageItem[] = [];

    for (const client of clients) {
      const reasons: TriageItem['reasons'] = [];
      let priority = 0;

      // Risk flags — highest priority
      if (client.hasRiskFlag) {
        reasons.push({
          label: 'Active risk flag',
          icon: <AlertTriangle className="h-3 w-3" />,
          severity: 'critical',
        });
        priority += 100;
      }

      // Mood declining
      if (client.moodTrend === 'down') {
        reasons.push({
          label: 'Mood declining',
          icon: <TrendingDown className="h-3 w-3" />,
          severity: 'warning',
        });
        priority += 50;
      }

      // Low engagement — no check-in in 7+ days
      if (client.lastCheckIn) {
        const daysSince = differenceInDays(new Date(), new Date(client.lastCheckIn.created_at));
        if (daysSince >= 7) {
          reasons.push({
            label: `No check-in in ${daysSince} days`,
            icon: <Clock className="h-3 w-3" />,
            severity: 'warning',
          });
          priority += 30;
        }
      } else {
        reasons.push({
          label: 'Never checked in',
          icon: <Clock className="h-3 w-3" />,
          severity: 'info',
        });
        priority += 20;
      }

      // Overdue assignments
      if (client.pendingAssignments && client.pendingAssignments > 0) {
        reasons.push({
          label: `${client.pendingAssignments} pending assignment${client.pendingAssignments > 1 ? 's' : ''}`,
          icon: <ClipboardList className="h-3 w-3" />,
          severity: 'info',
        });
        priority += 10;
      }

      if (reasons.length > 0) {
        items.push({ client, reasons, priority });
      }
    }

    return items.sort((a, b) => b.priority - a.priority);
  }, [clients]);

  if (triageItems.length === 0) return null;

  const severityStyles = {
    critical: 'bg-destructive/10 text-destructive border-destructive/20',
    warning: 'bg-[hsl(38_92%_50%/0.1)] text-[hsl(38_92%_40%)] border-[hsl(38_92%_50%/0.2)]',
    info: 'bg-muted text-muted-foreground border-border',
  };

  return (
    <Card className="border-[hsl(38_92%_50%/0.3)] bg-[hsl(38_92%_50%/0.03)]">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-[hsl(38_92%_50%)]" />
          Clients Needing Review
          <Badge variant="secondary" className="text-[10px] ml-auto">{triageItems.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        <div className="space-y-2">
          {triageItems.slice(0, 8).map((item) => {
            const name = item.client.profile.nickname || 'Client';
            return (
              <button
                key={item.client.id}
                onClick={() => onSelectClient(item.client)}
                className="w-full flex items-center gap-3 p-2.5 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors text-left"
              >
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-sm font-semibold text-primary">{name[0].toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{name}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {item.reasons.map((r, i) => (
                      <span
                        key={i}
                        className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border ${severityStyles[r.severity]}`}
                      >
                        {r.icon}
                        {r.label}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
