import { useMemo } from 'react';
import { Lightbulb } from 'lucide-react';
import type { Client, Assignment } from './types';

interface TherapistInsightsCardProps {
  clients: Client[];
  assignments: Assignment[];
}

export function TherapistInsightsCard({ clients, assignments }: TherapistInsightsCardProps) {
  const bullets = useMemo(() => {
    const items: string[] = [];
    const improving = clients.filter(c => c.moodTrend === 'up').length;
    const declining = clients.filter(c => c.moodTrend === 'down').length;
    const lowEngagement = clients.filter(c => c.engagementLevel === 'low').length;

    if (improving > 0) items.push(`${improving} client${improving > 1 ? 's' : ''} improved mood scores`);
    if (declining > 0) items.push(`${declining} client${declining > 1 ? 's' : ''} showing declining mood`);
    if (lowEngagement > 0) items.push(`${lowEngagement} client${lowEngagement > 1 ? 's' : ''} disengaging`);

    const total = assignments.length;
    const completed = assignments.filter(a => a.status === 'completed').length;
    if (total > 0) {
      const rate = Math.round((completed / total) * 100);
      items.push(`Reflection completion: ${rate}%`);
    }

    const riskCount = clients.filter(c => c.hasRiskFlag).length;
    if (riskCount > 0) items.push(`${riskCount} active risk flag${riskCount > 1 ? 's' : ''}`);

    if (items.length === 0) items.push('All clients are stable this week');

    return items;
  }, [clients, assignments]);

  return (
    <div className="rounded-2xl border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Lightbulb className="h-4 w-4 text-amber-500" />
        Therapist Insights
      </h3>
      <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">This week</p>
      <ul className="space-y-2">
        {bullets.map((b, i) => (
          <li key={i} className="flex items-start gap-2 text-xs text-foreground">
            <span className="text-primary mt-0.5">•</span>
            <span>{b}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
