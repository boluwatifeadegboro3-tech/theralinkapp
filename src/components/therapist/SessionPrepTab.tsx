import { Brain, Lightbulb, TrendingDown, MessageSquare, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Client } from './types';

interface SessionPrepTabProps {
  activeClients: Client[];
  selectedClientId: string | null;
  onClientSelect: (clientId: string) => void;
  onGenerate: () => void;
  sessionPrep: string | null;
  isLoading: boolean;
}

interface PrepSection {
  title: string;
  icon: React.ElementType;
  color: string;
  content: string;
}

function parseSessionPrep(raw: string): PrepSection[] {
  const sections: PrepSection[] = [];

  const patterns = [
    { keywords: ['mood', 'emotional state', 'feeling', 'affect'], title: 'Mood Overview', icon: TrendingDown, color: 'text-blue-500' },
    { keywords: ['trigger', 'stressor', 'stress', 'anxiety', 'concern'], title: 'Key Triggers & Stressors', icon: AlertTriangle, color: 'text-amber-500' },
    { keywords: ['suggest', 'topic', 'discuss', 'explore', 'session', 'focus', 'agenda'], title: 'Suggested Session Topics', icon: MessageSquare, color: 'text-primary' },
    { keywords: ['progress', 'strength', 'positive', 'improve', 'achieve', 'milestone'], title: 'Progress & Strengths', icon: Lightbulb, color: 'text-green-500' },
  ];

  // Split by numbered list items, bullet points, or double newlines
  const lines = raw.split(/\n/).map(l => l.trim()).filter(Boolean);

  // Try to detect structured sections
  const structuredSections: { heading: string; lines: string[] }[] = [];
  let current: { heading: string; lines: string[] } | null = null;

  for (const line of lines) {
    const headingMatch = line.match(/^(?:\d+[\.\)]\s*|#{1,3}\s*|\*{1,2}|[-–]\s{0,2})([A-Z][^:]{3,40}):?\s*$/);
    if (headingMatch || /^[A-Z][^a-z]{2,}/.test(line) && line.length < 50) {
      if (current) structuredSections.push(current);
      current = { heading: line.replace(/^[#\d\.\)\*\-–\s]+/, '').replace(/:$/, ''), lines: [] };
    } else if (current) {
      current.lines.push(line);
    } else {
      if (!current) current = { heading: '', lines: [] };
      current.lines.push(line);
    }
  }
  if (current) structuredSections.push(current);

  if (structuredSections.length > 1) {
    structuredSections.forEach((sec) => {
      if (!sec.lines.length && !sec.heading) return;
      const combined = (sec.heading + ' ' + sec.lines.join(' ')).toLowerCase();
      const matched = patterns.find(p => p.keywords.some(k => combined.includes(k)));
      sections.push({
        title: sec.heading || (matched?.title ?? 'Notes'),
        icon: matched?.icon ?? Brain,
        color: matched?.color ?? 'text-muted-foreground',
        content: sec.lines.join('\n'),
      });
    });
    return sections.filter(s => s.content.trim());
  }

  // Fallback: semantic chunking by sentence
  const sentences = raw.match(/[^.!?]+[.!?]+/g) || [raw];
  const buckets: Record<string, string[]> = {};
  sentences.forEach(s => {
    const sl = s.toLowerCase();
    const matched = patterns.find(p => p.keywords.some(k => sl.includes(k)));
    const key = matched?.title ?? 'General Summary';
    if (!buckets[key]) buckets[key] = [];
    buckets[key].push(s.trim());
  });

  Object.entries(buckets).forEach(([key, sentences]) => {
    const pat = patterns.find(p => p.title === key);
    sections.push({
      title: key,
      icon: pat?.icon ?? Brain,
      color: pat?.color ?? 'text-muted-foreground',
      content: sentences.join(' '),
    });
  });

  return sections;
}

export function SessionPrepTab({
  activeClients,
  selectedClientId,
  onClientSelect,
  onGenerate,
  sessionPrep,
  isLoading,
}: SessionPrepTabProps) {
  const parsedSections = sessionPrep ? parseSessionPrep(sessionPrep) : [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          AI Session Prep
        </CardTitle>
        <CardDescription>
          Generate an AI-powered summary of your client's recent activity to prepare for your session.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={selectedClientId || ''} onValueChange={onClientSelect}>
              <SelectTrigger className="w-full sm:w-64">
                <SelectValue placeholder="Select a client" />
              </SelectTrigger>
              <SelectContent>
                {activeClients.map((client) => (
                  <SelectItem key={client.client_user_id} value={client.client_user_id}>
                    {client.profile.nickname || 'Client'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={onGenerate}
              disabled={!selectedClientId || isLoading}
              className="sm:w-auto"
            >
              {isLoading ? 'Generating…' : 'Generate Prep'}
            </Button>
          </div>

          {isLoading && (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
              <p className="text-muted-foreground text-sm">Analysing client data…</p>
            </div>
          )}

          {!isLoading && sessionPrep && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-semibold text-sm">Session Prep Summary</h4>
                <Badge variant="secondary" className="text-[10px]">AI Generated</Badge>
              </div>

              {parsedSections.length > 0 ? (
                parsedSections.map((section, i) => (
                  <Card key={i} className="bg-muted/40 border-border/60">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <section.icon className={`h-4 w-4 ${section.color}`} />
                        <span className="font-medium text-sm">{section.title}</span>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                        {section.content}
                      </p>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="p-4 bg-muted/50 rounded-lg border">
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{sessionPrep}</p>
                </div>
              )}
            </div>
          )}

          {!isLoading && !sessionPrep && selectedClientId && (
            <div className="p-6 text-center text-muted-foreground text-sm border border-dashed rounded-lg">
              <Brain className="h-8 w-8 mx-auto mb-2 opacity-40" />
              Click <span className="font-medium text-foreground">Generate Prep</span> to create an AI summary for this client.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
