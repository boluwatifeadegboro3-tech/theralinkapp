import { BrandLoader } from '@/components/BrandLoader';
import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Brain, Copy, Save, RefreshCw, Check } from 'lucide-react';
import { SessionSnapshotStrip } from './SessionSnapshotStrip';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { parseNoteSections } from '@/lib/sessionNoteSections';
import { buildSessionTopicText, SESSION_TOPICS_CHANGED } from '@/lib/sessionTopics';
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
  /** The therapist–client connection, so suggested topics can be added to the shared list. */
  connectionId?: string | null;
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

/** Older briefs used numbered headings ("1. Client Overview"); newer ones use "## ". */
function toBriefMarkdown(raw: string): string {
  return cleanMarkdown(raw)
    .split('\n')
    .map((line) => {
      const m = /^\s*\d+[.)]\s+([A-Z][^.!?:]{2,48}):?\s*$/.exec(line);
      return m ? `## ${m[1]}` : line;
    })
    .join('\n');
}

export function SessionPrepTab({
  activeClients,
  selectedClientId,
  onClientSelect,
  onGenerate,
  sessionPrep,
  isLoading,
  generatedAt,
  connectionId,
}: SessionPrepTabProps) {
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [savingToNotes, setSavingToNotes] = useState(false);

  const briefSections = sessionPrep ? parseNoteSections(toBriefMarkdown(sessionPrep)) : [];
  const [addedTopics, setAddedTopics] = useState<Set<string>>(new Set());
  const addTopic = useCallback(async (text: string) => {
    if (!user || !connectionId || addedTopics.has(text)) return;
    const { error } = await supabase.from('session_agenda_items').insert({ therapist_client_id: connectionId, author_user_id: user.id, text: buildSessionTopicText(text), source: 'manual' });
    if (error) { toast({ title: t('sessionPrep.topicFailed', "Couldn't add that topic"), variant: 'destructive' }); return; }
    setAddedTopics((prev) => new Set(prev).add(text));
    window.dispatchEvent(new CustomEvent(SESSION_TOPICS_CHANGED));
  }, [user, connectionId, addedTopics, t, toast]);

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
    <section aria-labelledby="ai-brief-title" className="space-y-5">
      <div className="rounded-[22px] bg-forest p-[18px] text-white">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/75">{t('sessionPrep.kicker', 'AI brief · last 7 days')}</p>
        <h3 id="ai-brief-title" className="mt-1.5 font-display text-[21px] leading-tight">{t('sessionPrep.titleWeek', 'Their week, in two minutes')}</h3>
        <p className="mt-1 text-[13.5px] text-white/80">{t('sessionPrep.descriptionShared', 'A short summary from what they shared. Check it before relying on it.')}</p>
        {selectedClientId && !isExternalClient && (
          <div className="mt-3.5">
            <SessionSnapshotStrip clientId={selectedClientId} tone="dark" />
          </div>
        )}
        {activeClients.length > 1 && (
          <Select value={selectedClientId || ''} onValueChange={onClientSelect}>
            <SelectTrigger className="mt-3.5 w-full border-white/30 bg-white/10 text-white sm:w-64" aria-label={t('sessionPrep.selectClient')}>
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
          className="mt-3.5 h-[46px] w-full gap-2 rounded-full bg-white sm:w-auto sm:px-8 text-[14.5px] font-semibold text-forest hover:bg-white/90"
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
            : t('sessionPrep.generateBtnShort', 'Write the brief')}
        </Button>
      </div>
        <div className="space-y-4">
          {isLoading && (
            <div className="p-8 text-center">
              <BrandLoader className="h-8 w-8   mx-auto mb-4" />
              <p className="text-muted-foreground text-sm">{t('sessionPrep.analysingData')}</p>
            </div>
          )}

          {!isLoading && sessionPrep && (
            <div className="rounded-[20px] border border-card-border bg-card px-5 py-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 text-[12.5px] text-muted-foreground">
                <span>
                  {generatedAt
                    ? t('sessionPrep.writtenAgo', 'Written {{when}}', { when: formatDistanceToNow(generatedAt, { addSuffix: true }) })
                    : t('sessionPrep.summaryTitle')}
                  <span className="sr-only"> · {clientName}</span>
                </span>
                <span className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" className="h-8 gap-1.5 px-2 text-[12.5px] font-semibold text-forest" onClick={handleCopy}>
                    {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                    {copied ? t('sessionPrep.copied') : t('sessionPrep.copyBtn')}
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 gap-1.5 px-2 text-[12.5px] font-semibold text-forest" onClick={handleSaveToNotes} disabled={savingToNotes}>
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('sessionPrep.saveToNotes')}
                  </Button>
                </span>
              </div>

              <div className="mt-5 space-y-6">
                {briefSections.map((section, i) => {
                  const heading = section.heading ?? '';
                  const key = heading.toLowerCase();
                  const isWatch = /watch|concern|flag/.test(key);
                  const isTopics = /ideas|talk about|agenda/.test(key);
                  const isLead = i === 0 && /in short|overview/.test(key);
                  const lines = section.blocks.flatMap((b) => b.lines);
                  return (
                    <section key={i} className={isWatch ? 'rounded-2xl bg-secondary/[0.07] px-4 py-3.5' : ''}>
                      {heading && <h4 className={`text-[11px] font-bold uppercase tracking-[0.12em] ${isWatch ? 'text-secondary' : 'text-sage'}`}>{heading}</h4>}
                      {isTopics && connectionId ? (
                        <ul className="mt-1.5 divide-y divide-border">
                          {lines.map((line) => (
                            <li key={line} className="flex items-center justify-between gap-3 py-2.5 text-[14.5px] leading-snug text-foreground">
                              <span className="min-w-0">{line}</span>
                              <button
                                type="button"
                                onClick={() => void addTopic(line)}
                                disabled={addedTopics.has(line)}
                                className="shrink-0 rounded-full border border-border px-3 py-1 text-[12px] font-semibold text-forest hover:bg-muted/60 disabled:border-transparent disabled:bg-sage-pale"
                                aria-label={addedTopics.has(line) ? t('sessionPrep.topicAddedAria', 'Added to topics: {{topic}}', { topic: line }) : t('sessionPrep.addTopicAria', 'Add to topics: {{topic}}', { topic: line })}
                              >
                                {addedTopics.has(line) ? t('sessionPrep.topicAdded', 'Added') : t('sessionPrep.addTopic', '+ Topics')}
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : section.blocks.map((block, j) => block.kind === 'list' ? (
                        <ul key={j} className="mt-1.5 list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-foreground marker:text-sage">
                          {block.lines.map((line, k) => <li key={k}>{line}</li>)}
                        </ul>
                      ) : (
                        <p key={j} className={`mt-1.5 leading-relaxed text-foreground ${isLead ? 'text-[16px]' : 'text-[14.5px]'}`}>{block.lines.join(' ')}</p>
                      ))}
                    </section>
                  );
                })}
              </div>
              <p className="mt-6 border-t border-border pt-3 text-[12px] text-muted-foreground">{t('sessionPrep.disclaimer', 'An AI summary of what they chose to share. Not a diagnosis.')}</p>
            </div>
          )}

          {!isLoading && !sessionPrep && !selectedClientId && (
            <div className="p-6 text-center text-muted-foreground text-sm border border-dashed rounded-lg">
              <Brain className="h-8 w-8 mx-auto mb-2 opacity-40" />
              {t('sessionPrep.selectClient')}
            </div>
          )}
        </div>
    </section>
  );
}
