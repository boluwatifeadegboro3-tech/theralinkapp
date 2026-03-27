import { useMemo } from 'react';
import { FileText, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Client } from './types';

interface SessionPrepPreviewProps {
  clients: Client[];
  onPrepare: (clientId: string) => void;
}

function getSuggestedFocus(client: Client): string {
  if (client.hasRiskFlag) return 'Safety check & crisis assessment';
  if (client.moodTrend === 'down') return 'Anxiety / mood coping strategies';
  if (client.engagementLevel === 'low') return 'Motivation & engagement';
  if (client.moodTrend === 'up') return 'Progress review & reinforcement';
  return 'General check-in';
}

function getSummary(client: Client): string {
  const parts: string[] = [];
  if (client.moodTrend === 'down') parts.push('Mood declined');
  else if (client.moodTrend === 'up') parts.push('Mood improving');
  else parts.push('Mood stable');

  if (client.engagementLevel === 'low') parts.push('low engagement');
  else if (client.engagementLevel === 'high') parts.push('strong engagement');

  if (client.hasRiskFlag) parts.push('active risk flag');

  const completed = client.assignmentCount && client.pendingAssignments != null
    ? client.assignmentCount - client.pendingAssignments
    : 0;
  if (completed > 0) parts.push(`${completed} tools completed`);

  return parts.join(' · ');
}

export function SessionPrepPreview({ clients, onPrepare }: SessionPrepPreviewProps) {
  const prepClients = useMemo(() => {
    // Prioritize: risk > declining > low engagement > others
    const sorted = [...clients].sort((a, b) => {
      const score = (c: Client) => {
        let s = 0;
        if (c.hasRiskFlag) s += 100;
        if (c.moodTrend === 'down') s += 50;
        if (c.engagementLevel === 'low') s += 30;
        return s;
      };
      return score(b) - score(a);
    });
    return sorted.slice(0, 3);
  }, [clients]);

  if (prepClients.length === 0) return null;

  return (
    <section>
      <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        Session Preparation
      </h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {prepClients.map((client) => {
          const name = client.profile.nickname || 'Client';
          const summary = getSummary(client);
          const focus = getSuggestedFocus(client);

          return (
            <div
              key={client.id}
              className="rounded-xl border bg-card p-4 space-y-3"
            >
              <p className="text-sm font-semibold text-foreground">{name}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{summary}</p>
              <div className="flex items-center gap-1.5">
                <FileText className="h-3 w-3 text-primary shrink-0" />
                <span className="text-xs text-primary font-medium">Focus: {focus}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs h-8 rounded-lg"
                onClick={() => onPrepare(client.client_user_id)}
              >
                Prepare session
              </Button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
