import { BrandLoader } from '@/components/BrandLoader';
import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Brain, Lightbulb, TrendingDown, MessageSquare, AlertTriangle, Copy, Save, RefreshCw, Check, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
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
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import type { Client } from './types';
import { parseGuideBrief, parseSessionBrief, type GuideBrief } from '@/lib/sessionBrief';
import lakePhoto from '@/assets/auth-forest-lake.webp';
import { GuideBriefView } from './GuideBriefView';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { OpenSafetyFlags } from './OpenSafetyFlags';
import { SessionBriefView } from './SessionBriefView';
import { useSay } from '@/i18n/plain';
import { BriefWeek } from './BriefWeek';
import { BriefFeedback } from './BriefFeedback';

interface SessionPrepTabProps {
  activeClients: Client[];
  selectedClientId: string | null;
  onClientSelect: (clientId: string) => void;
  onGenerate: () => void;
  sessionPrep: string | null;
  isLoading: boolean;
  generatedAt?: Date | null;
  onWriteNote?: () => void;
  onAddTopic?: () => void;
  /** When they meet next, if it is known. */
  when?: string | null;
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

  // Icons follow the brief's own headings; sections stay in the order the brief gives them.
  const patterns = [
    { keywords: ['safety', 'risk', 'flag', 'concern'], title: t('sessionPrep.sections.areasOfConcern'), icon: AlertTriangle, color: 'text-destructive' },
    { keywords: ['carried', 'earlier session'], title: t('sessionPrep.sections.keyPatterns'), icon: Clock, color: 'text-forest' },
    { keywords: ['since you last met', 'overview', 'mood', 'timeline'], title: t('sessionPrep.sections.quickOverview'), icon: TrendingDown, color: 'text-forest' },
    { keywords: ['between-session', 'between session', 'practice', 'homework'], title: t('sessionPrep.sections.keyPatterns'), icon: Check, color: 'text-forest' },
    { keywords: ['want to bring', 'topic', 'agenda'], title: t('sessionPrep.sections.suggestedSessionTopics'), icon: MessageSquare, color: 'text-forest' },
    { keywords: ['plan', 'goal', 'progress'], title: t('sessionPrep.sections.progressStrengths'), icon: Brain, color: 'text-forest' },
    { keywords: ['suggest', 'focus', 'question'], title: t('sessionPrep.sections.suggestedSessionTopics'), icon: Lightbulb, color: 'text-forest' },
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
      const heading = sec.heading.toLowerCase();
      const matched = patterns.find(p => p.keywords.some(k => heading.includes(k)));
      sections.push({
        title: sec.heading || t('sessionPrep.sections.notes'),
        icon: matched?.icon ?? Brain,
        color: matched?.color ?? 'text-muted-foreground',
        content,
      });
    });
    return sections.filter(s => s.content.trim());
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
  onWriteNote,
  onAddTopic,
  when,
}: SessionPrepTabProps) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [savingToNotes, setSavingToNotes] = useState(false);
  const [printing, setPrinting] = useState(false);

  // Thera's hand-over (current shape); briefs saved earlier keep their own layout.
  const guide = parseGuideBrief(sessionPrep);
  const brief = guide ? null : parseSessionBrief(sessionPrep);
  const parsedSections = sessionPrep && !guide && !brief ? parseSessionPrep(sessionPrep, t) : [];

  const selectedClient = activeClients.find(c => (c.client_user_id || c.external_client_id) === selectedClientId);
  const clientName = selectedClient?.profile.nickname || t('sessionPrep.clientFallback');

  const handleCopy = useCallback(async () => {
    if (!sessionPrep) return;
    await navigator.clipboard.writeText(sessionPrep);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: t('sessionPrep.copied') });
  }, [sessionPrep, t, toast]);

  /** A file, never a print window, which phones block without saying so. */
  const saveFile = async (b: GuideBrief) => {
    setPrinting(true);
    try {
      const { saveSummaryPdf } = await import('@/lib/summaryPdf');
      const list = (items: (string | null | undefined)[]) => items.filter((x): x is string => !!x?.trim());
      const day = format(generatedAt ?? new Date(), 'd MMMM yyyy');
      await saveSummaryPdf({
        title: `${t('sessionPrep.titleBeforeSession', 'Before the session')}: ${clientName}`,
        note: day,
        rtl: document.documentElement.dir === 'rtl',
        file: `theralink-brief-${format(generatedAt ?? new Date(), 'yyyy-MM-dd')}.pdf`,
        parts: [
          { heading: say('In short'), lines: list([b.short]) },
          { heading: say('How their time has been'), lines: list([b.since]) },
          { heading: say('Day by day'), lines: list((b.days ?? []).map((d) => `${d.day}: ${d.text}${d.felt ? ` (${d.felt})` : ''}`)) },
          { heading: say('What to talk about'), lines: b.points.flatMap((p, i) => list([`${i + 1}. ${p.title}`, p.why, ...p.said.map((q) => `“${q.text}” ${q.source}`), ...p.ask.map((q) => `${t('guideBrief.youCouldAsk', 'You could ask')}: “${q}”`)])) },
          { heading: say('What {{name}} wants to talk about', { name: clientName }), lines: (b.theirs ?? []).flatMap((x) => list([x.title, x.about])) },
          { heading: say('Where Theralink suggests you focus'), lines: (b.focus ?? []).flatMap((x) => list([x.title, x.why])) },
          { heading: t('guideBrief.fromLast', 'From last session'), lines: b.fromLast.flatMap((x) => list([x.agreed, x.since])) },
          { heading: say('What helped'), lines: b.helped.map((h) => list([h.what, h.said]).join('. ')) },
          { heading: t('guideBrief.changed', "What's changed"), lines: b.changed.map((c) => c.text) },
        ].filter((part) => part.lines.length > 0),
      });
    } catch {
      notifySaveFailed();
    } finally {
      setPrinting(false);
    }
  };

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
        description: t('sessionPrep.savedToNotes') || say('Saved to Session Notes.'),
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

  const quiet = 'min-h-11 px-1 text-[15px] font-semibold text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 dark:text-foreground';

  return (
    <section aria-labelledby="ai-brief-title" className="space-y-5">
      <div className="on-photo relative isolate flex min-h-[200px] flex-wrap items-end justify-between gap-5 overflow-hidden rounded-[26px] bg-[#16281f] px-6 pb-6 pt-16 text-white sm:px-8">
        <img src={lakePhoto} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(18,38,31,.25),rgba(18,38,31,.6)_45%,rgba(18,38,31,.92))]" />
        <div className="min-w-0">
          <h3 id="ai-brief-title" className="font-display text-[32px] leading-tight text-white sm:text-[36px]">{t('sessionPrep.titleBeforeSession', 'Before the session')}</h3>
          <p className="mt-1 max-w-xl text-[16px] text-white">{selectedClient ? clientName : t('sessionPrep.descriptionShort', 'A short read before you meet.')}{selectedClient && when && <span className="block text-[15px] text-white/90">{when}</span>}{guide && !isLoading && generatedAt && <span className="block text-[15px] text-white/90">{say('Prepared {{when}}', { when: formatDistanceToNow(generatedAt, { addSuffix: true }) })}</span>}</p>
        </div>
        <button
          type="button"
          onClick={onGenerate}
          disabled={!selectedClientId || isLoading}
          className="inline-flex min-h-[52px] w-full shrink-0 items-center justify-center gap-2 rounded-full bg-white px-7 text-[16px] font-semibold text-[#1f4636] transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1f4636] disabled:opacity-70 sm:w-auto"
        >
          {isLoading ? <BrandLoader className="h-4 w-4" /> : sessionPrep ? <RefreshCw className="h-4 w-4" aria-hidden="true" /> : null}
          {isLoading
            ? t('sessionPrep.generating')
            : sessionPrep
            ? t('sessionPrep.refreshBtn')
            : t('sessionPrep.generateBtnPrepare', 'Prepare the brief')}
        </button>
      </div>
      <div className="empty:hidden">
        {activeClients.length > 1 && (
          <Select value={selectedClientId || ''} onValueChange={onClientSelect}>
            <SelectTrigger className="mt-6 h-11 w-full sm:w-64" aria-label={t('sessionPrep.selectClient')}>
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
        {sessionPrep && !brief && !guide && <p className="mt-6 text-[13px] leading-relaxed text-muted-foreground">{t('sessionPrep.sourceNote', 'Written with AI from what your client shared and what you recorded. It never diagnoses; check it against your own notes.')}</p>}
      </div>
        <div className="space-y-4">
          {isLoading && (
            <div className="p-8 text-center">
              <BrandLoader className="h-8 w-8   mx-auto mb-4" />
              <p className="text-muted-foreground text-sm">{t('sessionPrep.analysingData')}</p>
              {selectedClient?.client_user_id && <BriefFeedback key={`${selectedClient.client_user_id}:${generatedAt?.toISOString() ?? 'saved'}`} clientId={selectedClient.client_user_id} briefKey={generatedAt?.toISOString() ?? 'saved'} />}
            </div>
          )}

          {!isLoading && sessionPrep && (
            <div className="space-y-4">
              {/* Briefs saved in an older shape keep their own strip; the current one has these at its foot. */}
              {!guide &&
              <div className="rounded-xl border border-border/60 bg-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-sm">{brief ? clientName : `${t('sessionPrep.summaryTitle')}. ${clientName}`}</h4>
                  {!brief && <Badge variant="secondary" className="text-[10px]">{say('AI')}</Badge>}
                  {generatedAt && !brief && (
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
                    className="h-11 gap-1.5 text-[13px]"
                    onClick={handleCopy}
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? t('sessionPrep.copied') : t('sessionPrep.copyBtn')}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-11 gap-1.5 text-[13px]"
                    onClick={handleSaveToNotes}
                    disabled={savingToNotes}
                  >
                    <Save className="h-3.5 w-3.5" />
                    {t('sessionPrep.saveToNotes')}
                  </Button>
                </div>
              </div>}

              {selectedClient?.client_user_id && !guide?.days?.length && <BriefWeek key={selectedClient.client_user_id} clientId={selectedClient.client_user_id} />}
              {guide ? (
                <GuideBriefView
                  brief={guide}
                  clientId={selectedClient?.is_external ? null : selectedClient?.client_user_id ?? null}
                  clientName={clientName}
                  sendTo={user && selectedClient?.client_user_id && !selectedClient.is_external ? { therapistId: user.id, clientId: selectedClient.client_user_id, name: clientName } : undefined}
                  safety={selectedClient?.client_user_id && !selectedClient.is_external ? (
                    <OpenSafetyFlags
                      clientUserId={selectedClient.client_user_id}
                      whenNone={<p className="rounded-[18px] bg-sage-pale px-5 py-3.5 text-[15.5px] leading-relaxed text-foreground">{say('No open safety flags. This is not an all clear: ask as you normally would.')}</p>}
                    />
                  ) : undefined}
                >
                  <div className="flex flex-wrap gap-3">
                    {onWriteNote && <Button className="h-[52px] rounded-full px-7 text-[16px]" onClick={onWriteNote}>{say('Write a note')}</Button>}
                    {onAddTopic && <Button variant="outline" className="h-[52px] rounded-full px-7 text-[16px]" onClick={onAddTopic}>{say('Add a topic')}</Button>}
                    <Button variant="outline" className="h-[52px] rounded-full px-7 text-[16px]" disabled={printing} onClick={() => void saveFile(guide)}>{printing ? say('Saving…') : say('Save as PDF')}</Button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-5">
                    <button type="button" onClick={() => void handleCopy()} className={quiet}>{copied ? t('sessionPrep.copied') : t('sessionPrep.copyBtn')}</button>
                    <button type="button" onClick={() => void handleSaveToNotes()} disabled={savingToNotes} className={quiet}>{t('sessionPrep.saveToNotes')}</button>
                  </div>
                </GuideBriefView>
              ) : brief ? (
                <SessionBriefView brief={brief} clientId={selectedClientId} />
              ) : parsedSections.length > 0 ? (
                parsedSections.map((section, i) => {
                  const lines = section.content.split('\n').map(l => l.trim()).filter(Boolean);
                  const bulletLines = lines.filter(l => /^-\s+/.test(l)).map(l => l.replace(/^-\s+/, ''));
                  const proseLines = lines.filter(l => !/^-\s+/.test(l));
                  const hasBullets = bulletLines.length > 0;
                  return (
                    <Card key={i} className="bg-card border-card-border">
                      <CardContent className="p-5 sm:p-6">
                        <div className="mb-3 flex items-center gap-2.5">
                          <section.icon className={`h-[18px] w-[18px] ${section.color}`} aria-hidden="true" />
                          <h4 className="text-[15px] font-semibold text-foreground">{section.title}</h4>
                        </div>
                        {proseLines.length > 0 && (
                          <p className="mb-2 whitespace-pre-wrap text-[14.5px] leading-relaxed text-foreground/85">
                            {proseLines.join('\n')}
                          </p>
                        )}
                        {hasBullets && (
                          <ul className="list-disc space-y-2.5 pl-5 text-[14.5px] leading-relaxed text-foreground/85">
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
              {selectedClient?.client_user_id && <BriefFeedback key={`${selectedClient.client_user_id}:${generatedAt?.toISOString() ?? 'saved'}`} clientId={selectedClient.client_user_id} briefKey={generatedAt?.toISOString() ?? 'saved'} />}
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
