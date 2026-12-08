import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, MessageCircle } from 'lucide-react';
import { differenceInDays } from 'date-fns';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { Button } from '@/components/ui/button';
import type { Client } from './types';

export interface TriageItem {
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

/**
 * Clients who need a look, most serious first: safety flags, falling mood,
 * a week without a check-in, never checked in, or low engagement. Shared by
 * this list and the console's Today "Needs you" list.
 */
export function useTriageItems(clients: Client[]): TriageItem[] {
  const { t } = useTranslation('therapist');
  return useMemo(() => {
    const items: TriageItem[] = [];

    const getLastActivity = (client: Client) =>
      client.lastCheckIn
        ? formatDistanceToNow(new Date(client.lastCheckIn.created_at), { addSuffix: true })
        : t('clientTriageList.lastActivityNever');

    for (const client of clients) {
      // External clients (no platform account) cannot check in — never surface
      // them as "Disconnected / Never checked in".
      if ((client as any).is_external) continue;

      // Newly connected (< 7 days) clients get grace time. Only surface immediately
      // if there's an active risk flag.
      const connectedAt = (client as any).connected_at ? new Date((client as any).connected_at) : null;
      const daysConnected = connectedAt ? differenceInDays(new Date(), connectedAt) : 999;

      if (client.hasRiskFlag) {
        items.push({ client, reason: t('clientTriageList.reasonRiskFlag'), lastActivity: getLastActivity(client), severity: 'critical', statusTag: t('clientTriageList.statusAtRisk'), statusColor: 'bg-destructive/10 text-destructive' });
        continue;
      }

      if (daysConnected < 7) continue;

      if (client.moodTrend === 'down') {
        items.push({ client, reason: t('clientTriageList.reasonMoodDropped'), lastActivity: getLastActivity(client), severity: 'warning', statusTag: t('clientTriageList.statusLow'), statusColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' });
        continue;
      }

      if (client.lastCheckIn) {
        const daysSince = differenceInDays(new Date(), new Date(client.lastCheckIn.created_at));
        if (daysSince >= 7) {
          items.push({ client, reason: t('clientTriageList.reasonNoActivity', { days: daysSince }), lastActivity: getLastActivity(client), severity: 'warning', statusTag: t('clientTriageList.statusInactive'), statusColor: 'bg-muted text-muted-foreground' });
          continue;
        }
      } else {
        items.push({ client, reason: t('clientTriageList.reasonNeverCheckedIn'), lastActivity: t('clientTriageList.lastActivityNever'), severity: 'warning', statusTag: t('clientTriageList.statusInactive'), statusColor: 'bg-muted text-muted-foreground' });
        continue;
      }

      if (client.engagementLevel === 'low') {
        items.push({ client, reason: t('clientTriageList.reasonLowEngagement'), lastActivity: getLastActivity(client), severity: 'warning', statusTag: t('clientTriageList.statusLow'), statusColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' });
      }
    }

    return items.sort((a, b) => (a.severity === 'critical' ? -1 : 1) - (b.severity === 'critical' ? -1 : 1));
  }, [clients, t]);
}

export function ClientTriageList({ clients, onSelectClient, onChat }: ClientTriageListProps) {
  const { t } = useTranslation('therapist');
  const [expanded, setExpanded] = useState(false);
  const triageItems = useTriageItems(clients);

  if (triageItems.length === 0) return null;

  const displayed = expanded ? triageItems : triageItems.slice(0, 5);

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          {t('clientTriageList.heading')}
        </h2>
        {triageItems.length > 5 && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            className="text-xs font-medium text-primary hover:underline underline-offset-2"
          >
            {expanded
              ? t('clientTriageList.showLess')
              : t('clientTriageList.moreCount', { count: triageItems.length - 5 })}
          </button>
        )}
      </div>

      <div className="rounded-2xl border bg-card divide-y">
        {displayed.map((item) => {
          const name = item.client.profile.nickname || t('clientTriageList.clientFallback');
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
                <p className="text-xs text-muted-foreground mt-0.5">{t('clientTriageList.lastActivityLine', { reason: item.reason, time: item.lastActivity })}</p>
              </div>

              <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                {onChat && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full"
                    onClick={() => onChat(item.client)}
                    aria-label={t('clientTriageList.chatAria', { name })}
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
                  {t('clientTriageList.view')}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
