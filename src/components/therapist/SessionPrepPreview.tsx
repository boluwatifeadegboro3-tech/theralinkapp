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

function getMoodLabel(client: Client): string {
  if (!client.lastCheckIn) return 'No data';
  const m = client.lastCheckIn.mood_int;
  if (m >= 7) return 'Good';
  if (m >= 4) return 'Moderate';
  return 'Low';
}

function getExerciseStatus(client: Client): string {
  if (!client.assignmentCount) return 'No exercises assigned';
  const completed = client.assignmentCount - (client.pendingAssignments || 0);
  if (completed === 0) return 'Not completed';
  return `${completed}/${client.assignmentCount} completed`;
}

export function SessionPrepPreview({ clients, onPrepare }: SessionPrepPreviewProps) {
  const prepClients = useMemo(() => {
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
          const mood = getMoodLabel(client);
          const exercise = getExerciseStatus(client);
          const focus = getSuggestedFocus(client);

          const moodColor = mood === 'Low' ? 'text-destructive' : mood === 'Good' ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400';

          return (
            <div
              key={client.id}
              className="rounded-2xl border bg-card p-4 space-y-3"
            >
              <p className="text-sm font-semibold text-foreground">{name}</p>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">Last mood</span>
                  <span className={`text-[11px] font-semibold ${moodColor}`}>{mood}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">Exercises</span>
                  <span className="text-[11px] font-medium text-foreground">{exercise}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 pt-1 border-t border-border/50">
                <FileText className="h-3 w-3 text-primary shrink-0" />
                <span className="text-[11px] text-primary font-medium">Focus: {focus}</span>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs h-8 rounded-full"
                onClick={() => onPrepare(client.client_user_id)}
              >
                Generate Full Prep
              </Button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
