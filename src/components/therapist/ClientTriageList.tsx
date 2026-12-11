import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageCircle } from 'lucide-react';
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
  /** Lower comes first: safety, mood drop, then quiet clients (longest first). */
  rank: number;
}

interface ClientTriageListProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
  onChat?: (client: Client) => void;
}

export function ClientTriageList({ clients, onSelectClient, onChat }: ClientTriageListProps) {
  const { t } = useTranslation('therapist');
  const [expanded, setExpanded] = useState(false);
  const triageItems = useMemo(() => {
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
        items.push({ client, reason: t('clientTriageList.reasonRiskFlag'), lastActivity: getLastActivity(client), severity: 'critical', statusTag: t('clientTriageList.tagSafety', 'Safety flag'), statusColor: 'bg-destructive/10 text-destructive', rank: 0 });
        continue;
      }

      if (daysConnected < 7) continue;

      if (client.moodTrend === 'down') {
        const days = client.lastCheckIn ? differenceInDays(new Date(), new Date(client.lastCheckIn.created_at)) : null;
        items.push({ client, reason: t('clientTriageList.reasonMoodDropped'), lastActivity: getLastActivity(client), severity: 'warning', statusTag: days != null ? t('clientTriageList.tagMoodDroppedDays', { count: Math.max(1, days), defaultValue_one: 'Mood dropped · {{count}} day', defaultValue_other: 'Mood dropped · {{count}} days' }) : t('clientTriageList.tagMoodDropped', 'Mood dropped'), statusColor: 'bg-secondary/15 text-secondary', rank: 1 });
        continue;
      }

      if (client.lastCheckIn) {
        const daysSince = differenceInDays(new Date(), new Date(client.lastCheckIn.created_at));
        if (daysSince >= 7) {
          items.push({ client, reason: t('clientTriageList.reasonNoActivity', { days: daysSince }), lastActivity: getLastActivity(client), severity: 'warning', statusTag: t('clientTriageList.tagQuietDays', { count: daysSince, defaultValue_one: 'Not checked in · {{count}} day', defaultValue_other: 'Not checked in · {{count}} days' }), statusColor: 'bg-muted text-muted-foreground', rank: 2 + 1 / (daysSince + 1) });
          continue;
        }
      } else {
        items.push({ client, reason: t('clientTriageList.reasonNeverCheckedIn'), lastActivity: t('clientTriageList.lastActivityNever'), severity: 'warning', statusTag: t('clientTriageList.tagNeverCheckedIn', 'Not checked in yet'), statusColor: 'bg-muted text-muted-foreground', rank: 2 });
        continue;
      }

      if (client.engagementLevel === 'low') {
        items.push({ client, reason: t('clientTriageList.reasonLowEngagement'), lastActivity: getLastActivity(client), severity: 'warning', statusTag: t('clientTriageList.tagLowEngagement', 'Low engagement'), statusColor: 'bg-muted text-muted-foreground', rank: 3 });
      }
    }

    return items.sort((a, b) => a.rank - b.rank);
  }, [clients, t]);

  if (triageItems.length === 0) return null;

  const displayed = expanded ? triageItems : triageItems.slice(0, 5);

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-[23px] leading-tight text-foreground">
          {t('clientTriageList.headingShort1', 'Needs')} <span className="italic font-light text-[#4b7a63]">{t('clientTriageList.headingShort2', 'attention')}</span>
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

      <div className="overflow-hidden rounded-[18px] border border-card-border bg-card divide-y divide-border/60">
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
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <p className="text-[15px] font-semibold truncate">{name}</p>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${item.statusColor}`}>
                    {item.statusTag}
                  </span>
                </div>
                <p className="text-[12.5px] text-muted-foreground mt-0.5">{item.client.lastCheckIn ? t('clientTriageList.lastActiveLine', 'Last active {{time}}', { time: item.lastActivity }) : t('clientTriageList.noCheckInsYet', 'No check-ins yet')}</p>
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
                  className="h-8 rounded-full px-3.5 text-[13px] font-semibold"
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
