import { AlertTriangle } from 'lucide-react';
import type { Client } from '../types';

interface AlertsPanelCardProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

export function AlertsPanelCard({ clients, onSelectClient }: AlertsPanelCardProps) {
  const alerts = clients.filter((c) => c.hasRiskFlag || c.moodTrend === 'down');

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">Alerts</h3>
        {alerts.length > 0 && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-destructive/10 text-destructive font-semibold">
            {alerts.length}
          </span>
        )}
      </div>

      {alerts.length === 0 ? (
        <p className="text-xs text-muted-foreground py-4 text-center">No active alerts ✓</p>
      ) : (
        <div className="space-y-2">
          {alerts.slice(0, 5).map((c) => (
            <button
              key={c.id}
              onClick={() => onSelectClient(c)}
              className="w-full flex items-start gap-2.5 p-3 rounded-xl bg-destructive/5 hover:bg-destructive/10 transition-colors text-left"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-destructive shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{c.profile.nickname || 'Client'}</p>
                <p className="text-[11px] text-destructive/80">
                  {c.hasRiskFlag ? 'Risk flag active' : 'Mood declining'}
                </p>
              </div>
              <span className="text-[10px] text-muted-foreground shrink-0 mt-0.5">Review →</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
