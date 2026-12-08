import { BrandLoader } from '@/components/BrandLoader';
import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Brain, Lightbulb, TrendingDown, MessageSquare, AlertTriangle, Copy, Save, RefreshCw, Check, Clock } from 'lucide-react';
import { SessionSnapshotStrip } from './SessionSnapshotStrip';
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
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { formatDistanceToNow } from '@/lib/dateFormat';
import type { Client } from './types';

interface SessionPrepTabProps {
  activeClients: Client[];
  selectedClientId: string | null;
  onClientSelect: (clientId: string) => void;
  onGenerate: () => void;
  sessionPrep: string | null;
  isLoading: boolean;
  generatedAt?: Date | null;
}

interface PrepSection {
  title: string;
  icon: React.ElementType;
  color: string;
  content: string;
}

function cleanMarkdown(raw: string): string {
  return raw
    // Drop preamble lines like "Here's a session prep note for Ella:"
    .replace(/^\s*here'?s? (a |the )?(session )?prep( note)? (for|on)[^\n]*\n+/i, '')
    // Strip bold markers
    .replace(/\*\*/g, '')
    // Normalize bullets: "- ", "* ", "• " -> "- "
    .replace(/^[ \t]*[*•][ \t]+/gm, '- ')
    .trim();
}

function parseSessionPrep(rawInput: string, t: TFunction): PrepSection[] {
  const raw = cleanMarkdown(rawInput);
  const sections: PrepSection[] = [];

  const SECTION_ORDER = [
    t('sessionPrep.sections.quickOverview'),
    t('sessionPrep.sections.keyPatterns'),
    t('sessionPrep.sections.keyTriggersStressors'),
    t('sessionPrep.sections.suggestedSessionTopics'),
    t('sessionPrep.sections.progressStrengths'),
    t('sessionPrep.sections.areasOfConcern'),
  ];

  const patterns = [
    { keywords: ['overview', 'mood', 'emotional state', 'feeling', 'affect', 'state'], title: t('sessionPrep.sections.quickOverview'), icon: TrendingDown, color: 'text-blue-500' },
    { keywords: ['pattern', 'trend', 'behavior', 'behaviour', 'key pattern'], title: t('sessionPrep.sections.keyPatterns'), icon: Brain, color: 'text-purple-500' },
    { keywords: ['trigger', 'stressor', 'stress', 'anxiety'], title: t('sessionPrep.sections.keyTriggersStressors'), icon: AlertTriangle, color: 'text-amber-500' },
    { keywords: ['suggest', 'topic', 'discuss', 'explore', 'agenda', 'discussion point'], title: t('sessionPrep.sections.suggestedSessionTopics'), icon: MessageSquare, color: 'text-primary' },
    { keywords: ['progress', 'strength', 'win', 'positive', 'improve', 'achieve', 'milestone', 'accomplish'], title: t('sessionPrep.sections.progressStrengths'), icon: Lightbulb, color: 'text-green-500' },
    { keywords: ['concern', 'risk', 'flag', 'attention', 'monitor', 'area of'], title: t('sessionPrep.sections.areasOfConcern'), icon: AlertTriangle, color: 'text-red-500' },
  ];

  const lines = raw.split(/\n/).map(l => l.trim()).filter(Boolean);

  const structuredSections: { heading: string; lines: string[] }[] = [];
  let current: { heading: string; lines: string[] } | null = null;

  for (const line of lines) {
    const headingMatch =
      line.match(/^(?:\d+[\.\)]\s*)(.+):?\s*$/) ||
      line.match(/^#{1,3}\s*\*{0,2}(.+?)\*{0,2}:?\s*$/) ||
      line.match(/^\*{1,2}([A-Z][^*]{3,50})\*{1,2}:?\s*$/);
    if (headingMatch) {
      if (current) structuredSections.push(current);
      current = {
        // no-dashes-allow (regex character class, not user copy)
        heading: headingMatch[1].replace(/^[#\d\.\)\*\-–\s]+/, '').replace(/:$/, '').trim(),
        lines: []
      };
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
      const content = sec.lines.join('\n').trim();
      // Drop trivial stub sections (e.g. just "Here's a session prep note for Ella:")
      if (!content || content.length < 12) return;
      const combined = (sec.heading + ' ' + content).toLowerCase();
      const matched = patterns.find(p => p.keywords.some(k => combined.includes(k)));
      sections.push({
        title: sec.heading || (matched?.title ?? t('sessionPrep.sections.notes')),
        icon: matched?.icon ?? Brain,
        color: matched?.color ?? 'text-muted-foreground',
        content,
      });
    });
    // Stable clinical order: known sections first (in SECTION_ORDER), then any extras
    const indexOf = (title: string) => {
      const i = SECTION_ORDER.findIndex(s => title.toLowerCase().includes(s.toLowerCase()));
      return i === -1 ? 999 : i;
    };
    return sections
      .filter(s => s.content.trim())
      .sort((a, b) => indexOf(a.title) - indexOf(b.title));
  }

  // Fallback: semantic chunking
  const sentences = raw.match(/[^.!?]+[.!?]+/g) || [raw];
  const buckets: Record<string, string[]> = {};
  sentences.forEach(s => {
    const sl = s.toLowerCase();
    const matched = patterns.find(p => p.keywords.some(k => sl.includes(k)));
    const key = matched?.title ?? t('sessionPrep.sections.generalSummary');
    if (!buckets[key]) buckets[key] = [];
    buckets[key].push(s.trim());
  });

  Object.entries(buckets).forEach(([key, sents]) => {
    const pat = patterns.find(p => p.title === key);
    sections.push({
      title: key,
      icon: pat?.icon ?? Brain,
      color: pat?.color ?? 'text-muted-foreground',
      content: sents.join(' '),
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
  generatedAt,
}: SessionPrepTabProps) {
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [savingToNotes, setSavingToNotes] = useState(false);

  const parsedSections = sessionPrep ? parseSessionPrep(sessionPrep, t) : [];

  const selectedClient = activeClients.find(c => (c.client_user_id || c.external_client_id) === selectedClientId);
  const isExternalClient = selectedClient?.is_external;
  const clientName = selectedClient?.profile.nickname || t('sessionPrep.clientFallback');

  const handleCopy = useCallback(async () => {
    if (!sessionPrep) return;
    await navigator.clipboard.writeText(sessionPrep);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: t('sessionPrep.copied') });
  }, [sessionPrep, t, toast]);

  const handleSaveToNotes = useCallback(async () => {
    if (!sessionPrep || !user || !selectedClientId) return;
    setSavingToNotes(true);
    try {
      const { error } = await supabase.from('therapist_session_notes').insert({
        therapist_id: user.id,
        client_id: selectedClientId,
        note_type: 'session_prep',
        session_type: 'review',
        content: sessionPrep,
        note_content: sessionPrep,
        session_date: new Date().toISOString().slice(0, 10),
      } as any);
      if (error) throw error;
      toast({
        title: t('sessionPrep.saveToNotes'),
        description: t('sessionPrep.savedToNotes') || 'Saved to Session Notes.',
      });
    } catch (err: any) {
      console.error('Save to notes failed:', err);
      toast({
        title: t('sessionPrep.couldNotSaveTitle'),
        description: err?.message || t('sessionPrep.couldNotSaveDescription'),
        variant: 'destructive',
      });
    } finally {
      setSavingToNotes(false);
    }
  }, [sessionPrep, user, selectedClientId, t, toast]);


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          {t('sessionPrep.title')}
        </CardTitle>
        <CardDescription>
          {t('sessionPrep.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
          <div className="space-y-4">
            {/* Session Snapshot Strip */}
            {selectedClientId && !isExternalClient && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{t('sessionPrep.snapshotLabel')}</p>
                <SessionSnapshotStrip clientId={selectedClientId} />
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
            {/* Inside one client's page there is nothing to choose. */}
            {activeClients.length > 1 && (
            <Select value={selectedClientId || ''} onValueChange={onClientSelect}>
              <SelectTrigger className="w-full sm:w-64" aria-label={t('sessionPrep.selectClient')}>
                <SelectValue placeholder={t('sessionPrep.selectClient')} />
              </SelectTrigger>
              <SelectContent>
                {activeClients.map((client) => {
                  const cid = client.client_user_id || client.external_client_id || client.id;
                  return (
                    <SelectItem key={cid} value={cid}>
                      {client.profile.nickname || t('sessionPrep.clientFallback')}
                      {client.is_external && t('sessionPrep.externalSuffix')}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            )}
            <Button
              onClick={onGenerate}
              disabled={!selectedClientId || isLoading}
              className="sm:w-auto gap-2"
            >
              {isLoading ? (
                <BrandLoader className="h-4 w-4" />
              ) : sessionPrep ? (
                <RefreshCw className="h-4 w-4" />
              ) : (
                <Brain className="h-4 w-4" />
              )}
              {isLoading
                ? t('sessionPrep.generating')
                : sessionPrep
                ? t('sessionPrep.refreshBtn')
                : t('sessionPrep.generateBtn')}
            </Button>
          </div>

          {isLoading && (
            <div className="p-8 text-center">
              <BrandLoader className="h-8 w-8   mx-auto mb-4" />
              <p className="text-muted-foreground text-sm">{t('sessionPrep.analysingData')}</p>
            </div>
          )}

          {!isLoading && sessionPrep && (
            <div className="space-y-3">
              {/* Header strip with client name + meta + action buttons */}
              <div className="rounded-lg border border-border/60 bg-card px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-sm">{t('sessionPrep.summaryTitle')}. {clientName}</h4>
                  <Badge variant="secondary" className="text-[10px]">AI</Badge>
                  {generatedAt && (
                    <Badge variant="outline" className="text-[10px] gap-1 text-muted-foreground">
                      <Clock className="h-2.5 w-2.5" />
                      {t('sessionPrep.cached')}
                    </Badge>
                  )}
                  {generatedAt && (
                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatDistanceToNow(generatedAt, { addSuffix: true })}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1.5 text-xs"
                    onClick={handleCopy}
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? t('sessionPrep.copied') : t('sessionPrep.copyBtn')}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1.5 text-xs"
                    onClick={handleSaveToNotes}
                    disabled={savingToNotes}
                  >
                    <Save className="h-3.5 w-3.5" />
                    {t('sessionPrep.saveToNotes')}
                  </Button>
                </div>
              </div>

              {parsedSections.length > 0 ? (
                parsedSections.map((section, i) => {
                  const lines = section.content.split('\n').map(l => l.trim()).filter(Boolean);
                  const bulletLines = lines.filter(l => /^-\s+/.test(l)).map(l => l.replace(/^-\s+/, ''));
                  const proseLines = lines.filter(l => !/^-\s+/.test(l));
                  const hasBullets = bulletLines.length > 0;
                  return (
                    <Card key={i} className="bg-muted/40 border-border/60">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <section.icon className={`h-4 w-4 ${section.color}`} />
                          <span className="font-medium text-sm">{section.title}</span>
                        </div>
                        {proseLines.length > 0 && (
                          <p className="text-sm text-muted-foreground leading-relaxed mb-2 whitespace-pre-wrap">
                            {proseLines.join('\n')}
                          </p>
                        )}
                        {hasBullets && (
                          <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground leading-relaxed">
                            {bulletLines.map((b, bi) => (
                              <li key={bi}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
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
              {activeClients.length > 1 ? t('sessionPrep.noClientSelected') : t('sessionPrep.notGeneratedYet', 'Generate a short summary of their recent check-ins and practices before you meet.')}
            </div>
          )}

          {!isLoading && !sessionPrep && !selectedClientId && (
            <div className="p-6 text-center text-muted-foreground text-sm border border-dashed rounded-lg">
              <Brain className="h-8 w-8 mx-auto mb-2 opacity-40" />
              {t('sessionPrep.selectClient')}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
