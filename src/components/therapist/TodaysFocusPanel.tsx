import { Clock, MessageCircle, AlertTriangle, FileText } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Client } from './types';

interface TodaysFocusPanelProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

export function TodaysFocusPanel({ clients, onSelectClient }: TodaysFocusPanelProps) {
  const needsResponse = clients.filter(c => (c.unreadMessages ?? 0) > 0);
  const missedCheckIns = clients.filter(c => {
    if (!c.lastCheckIn) return true;
    const daysSince = Math.floor(
      (Date.now() - new Date(c.lastCheckIn.created_at).getTime()) / (1000 * 60 * 60 * 24)
    );
    return daysSince >= 3;
  });
  const riskClients = clients.filter(c => c.hasRiskFlag || c.moodTrend === 'down');

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <h3 className="text-sm font-semibold text-foreground">Today's Focus</h3>

      {/* Risk alerts */}
      {riskClients.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-medium text-destructive uppercase tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="h-3 w-3" /> Needs Attention
          </p>
          {riskClients.slice(0, 5).map(c => (
            <button
              key={c.id}
              onClick={() => onSelectClient(c)}
              className="w-full flex items-center gap-2.5 p-2 rounded-xl bg-destructive/5 hover:bg-destructive/10 transition-colors text-left"
            >
              <span className="w-2 h-2 rounded-full bg-destructive shrink-0" />
              <span className="text-sm font-medium truncate">{c.profile.nickname || 'Client'}</span>
              <span className="text-[10px] text-destructive ml-auto shrink-0">
                {c.hasRiskFlag ? 'Risk flag' : 'Mood drop'}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Unread messages */}
      {needsResponse.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <MessageCircle className="h-3 w-3" /> Awaiting Response
          </p>
          {needsResponse.slice(0, 4).map(c => (
            <button
              key={c.id}
              onClick={() => onSelectClient(c)}
              className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-accent transition-colors text-left"
            >
              <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
              <span className="text-sm truncate">{c.profile.nickname || 'Client'}</span>
              <span className="text-[10px] text-muted-foreground ml-auto">{c.unreadMessages} msg</span>
            </button>
          ))}
        </div>
      )}

      {/* Missed check-ins */}
      {missedCheckIns.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="h-3 w-3" /> Missed Check-ins
          </p>
          {missedCheckIns.slice(0, 4).map(c => (
            <button
              key={c.id}
              onClick={() => onSelectClient(c)}
              className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-accent transition-colors text-left"
            >
              <span className="w-2 h-2 rounded-full bg-warning shrink-0" />
              <span className="text-sm truncate">{c.profile.nickname || 'Client'}</span>
              <span className="text-[10px] text-muted-foreground ml-auto">
                {c.lastCheckIn
                  ? formatDistanceToNow(new Date(c.lastCheckIn.created_at), { addSuffix: true })
                  : 'Never'}
              </span>
            </button>
          ))}
        </div>
      )}

      {riskClients.length === 0 && needsResponse.length === 0 && missedCheckIns.length === 0 && (
        <p className="text-xs text-muted-foreground py-4 text-center">All clear — nothing urgent today ✓</p>
      )}
    </div>
  );
}
