import { assignmentRoute } from '@/lib/assignmentRoutes';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Heart, ArrowLeft, Send } from 'lucide-react';
import { assignableOptions } from '@/config/assignableItems';
import { TheralinkMark } from '@/components/TheralinkMark';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

interface SuggestResourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientId: string;
  clientName: string;
}

type SuggestionType = 'skill' | 'journal_prompt' | 'moment' | 'assessment' | 'library_guide' | 'external_link' | 'custom';

/** Only real web addresses can be shared as outside links. */
export function normaliseResourceUrl(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  const withScheme = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withScheme);
    if (!['http:', 'https:'].includes(u.protocol) || !u.hostname.includes('.')) return null;
    return u.toString().slice(0, 2000);
  } catch { return null; }
}

const CATALOG_TYPES: SuggestionType[] = ['moment', 'assessment', 'library_guide'];

export function SuggestResourceDialog({
  open,
  onOpenChange,
  clientId,
  clientName,
}: SuggestResourceDialogProps) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();
  const { t: tTools } = useTranslation('tools');
  // Every Toolkit exercise a client can open directly (assessments are set separately).
  const hubSections = tTools('allToolsHub.sections', { returnObjects: true }) as Record<string, { label?: string; tools?: Record<string, { title?: string }> }>;
  const TOOL_GROUPS = Object.entries(hubSections ?? {})
    .filter(([id, sec]) => id !== 'assessments' && sec?.tools)
    .map(([id, sec]) => ({
      id,
      label: sec.label ?? id,
      tools: Object.entries(sec.tools ?? {}).map(([toolId, tool]) => ({ id: toolId, label: tool?.title ?? toolId })),
    }));
  const TOOL_OPTIONS = TOOL_GROUPS.flatMap((g) => g.tools);
  const copyToolLink = async () => {
    if (!target) return;
    const link = `${window.location.origin}/tools?tool=${encodeURIComponent(target)}`;
    try {
      await navigator.clipboard.writeText(link);
      toast({ title: t('suggestResourceDialog.linkCopied'), description: t('suggestResourceDialog.linkCopiedBody') });
    } catch {
      window.prompt(t('suggestResourceDialog.copyLink'), link);
    }
  };
  const JOURNAL_PROMPTS = t('suggestResourceDialog.journalPrompts', { returnObjects: true }) as string[];
  const [type, setType] = useState<SuggestionType>('skill');
  const [target, setTarget] = useState('');
  const [note, setNote] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // Two-step flow: compose, then review exactly what the client will see before it is sent.
  const [reviewing, setReviewing] = useState(false);

  const reset = () => {
    setType('skill');
    setTarget('');
    setNote('');
    setCustomPrompt('');
    setCustomTitle('');
    setLinkUrl('');
    setReviewing(false);
  };

  const draft = ((): { title: string; target: string; detail: string; url?: string | null } | null => {
    if (type === 'external_link') {
      const url = normaliseResourceUrl(linkUrl);
      const title = customTitle.trim();
      return url && title ? { title, target: url, detail: url, url } : null;
    }
    if (type === 'custom') {
      const title = customTitle.trim();
      return title ? { title, target: title, detail: title } : null;
    }
    if (type === 'skill') {
      const tool = TOOL_OPTIONS.find((x) => x.id === target);
      return tool ? { title: t('suggestResourceDialog.tryPrefix', { label: tool.label }), target, detail: tool.label } : null;
    }
    if (type === 'journal_prompt') {
      const prompt = customPrompt.trim() || target;
      return prompt ? { title: t('suggestResourceDialog.journalPromptTitle'), target: prompt, detail: prompt } : null;
    }
    const opt = assignableOptions(type).find((o) => o.id === target);
    return opt ? { title: t('suggestResourceDialog.tryPrefix', { label: opt.label }), target, detail: opt.label } : null;
  })();

  const previewPath = draft && type !== 'external_link' && type !== 'custom'
    ? assignmentRoute({ assignment_type: type, suggestion_type: type, suggestion_target: draft.target, title: draft.title })
    : null;

  const typeLabel = (v: SuggestionType) => ({
    skill: t('suggestResourceDialog.typeSkill'),
    journal_prompt: t('suggestResourceDialog.typeJournalPrompt'),
    moment: t('suggestResourceDialog.typeMoment', 'Right Now moment'),
    assessment: t('suggestResourceDialog.typeAssessment', 'Check-up questionnaire'),
    library_guide: t('suggestResourceDialog.typeLibraryGuide', 'Library read'),
    external_link: t('suggestResourceDialog.typeExternalLink', 'Outside link (video, article, podcast)'),
    custom: t('suggestResourceDialog.typeCustom', 'Anything else, in your own words'),
  }[v]);

  const handleSubmit = async () => {
    if (!user?.id || !draft) return;
    const suggestionTarget = draft.target;
    const title = draft.title;

    setSubmitting(true);
    let error: { message: string } | null;
    try {
      const result = await supabase.from('therapist_assignments').insert({
        therapist_id: user.id,
        client_id: clientId,
        assignment_type: type,
        suggestion_type: type,
        resource_url: draft.url ?? null,
        suggestion_target: suggestionTarget,
        title,
        personal_note: note.trim() || null,
        status: 'assigned',
      });
      error = result.error;
    } catch (e: any) {
      error = e;
    } finally {
      setSubmitting(false);
    }

    if (error) {
      toast({
        title: t('suggestResourceDialog.errorTitle'),
        description: error.message,
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: t('suggestResourceDialog.sentTitle'),
      description: t('suggestResourceDialog.sentDesc', { name: clientName }),
    });
    reset();
    onOpenChange(false);
  };

  const canSubmit = !submitting && !!draft;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <TheralinkMark className="h-4 w-4 text-primary" />
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              {t('suggestResourceDialog.eyebrow')}
            </span>
          </div>
          <DialogTitle className="font-display text-xl">
            {t('suggestResourceDialog.title', { name: clientName })}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            {t('suggestResourceDialog.description')}
          </DialogDescription>
        </DialogHeader>

        {!reviewing ? (
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>{t('suggestResourceDialog.typeLabel')}</Label>
            <Select value={type} onValueChange={(v) => { setType(v as SuggestionType); setTarget(''); setCustomPrompt(''); }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="skill">{t('suggestResourceDialog.typeSkill')}</SelectItem>
                <SelectItem value="moment">{typeLabel('moment')}</SelectItem>
                <SelectItem value="assessment">{typeLabel('assessment')}</SelectItem>
                <SelectItem value="library_guide">{typeLabel('library_guide')}</SelectItem>
                <SelectItem value="journal_prompt">{t('suggestResourceDialog.typeJournalPrompt')}</SelectItem>
                <SelectItem value="external_link">{typeLabel('external_link')}</SelectItem>
                <SelectItem value="custom">{typeLabel('custom')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {type === 'skill' && (
            <div className="space-y-2">
              <Label>{t('suggestResourceDialog.toolLabel')}</Label>
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger>
                  <SelectValue placeholder={t('suggestResourceDialog.toolPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {TOOL_GROUPS.map((group) => (
                    <SelectGroup key={group.id}>
                      <SelectLabel className="text-xs text-muted-foreground">{group.label}</SelectLabel>
                      {group.tools.map((tool) => (
                        <SelectItem key={`${group.id}-${tool.id}`} value={tool.id}>
                          {tool.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
              {target && (
                <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-xs" onClick={copyToolLink}>
                  {t('suggestResourceDialog.copyLink')}
                </Button>
              )}
            </div>
          )}

          {CATALOG_TYPES.includes(type) && (
            <div className="space-y-2">
              <Label>{t('suggestResourceDialog.itemLabel', 'Choose one')}</Label>
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger>
                  <SelectValue placeholder={t('suggestResourceDialog.itemPlaceholder', 'Pick from Theralink')} />
                </SelectTrigger>
                <SelectContent>
                  {assignableOptions(type).map((o) => (
                    <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {(type === 'external_link' || type === 'custom') && (
            <div className="space-y-2">
              <Label htmlFor="suggest-title">{type === 'external_link' ? t('suggestResourceDialog.linkTitleLabel', 'What is it called?') : t('suggestResourceDialog.customTitleLabel', 'What would you like them to try?')}</Label>
              <Input id="suggest-title" value={customTitle} maxLength={120} onChange={(e) => setCustomTitle(e.target.value)}
                placeholder={type === 'external_link' ? t('suggestResourceDialog.linkTitlePlaceholder', 'For example: 10-minute video on the window of tolerance') : t('suggestResourceDialog.customTitlePlaceholder', 'For example: a 15-minute walk after work')} />
              {type === 'external_link' && (
                <>
                  <Label htmlFor="suggest-url">{t('suggestResourceDialog.linkUrlLabel', 'Web link')}</Label>
                  <Input id="suggest-url" type="url" inputMode="url" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://" aria-invalid={!!linkUrl.trim() && !normaliseResourceUrl(linkUrl)} />
                  {!!linkUrl.trim() && !normaliseResourceUrl(linkUrl) && (
                    <p className="text-xs text-destructive">{t('suggestResourceDialog.linkInvalid', 'Enter a full web address, like https://example.com')}</p>
                  )}
                </>
              )}
            </div>
          )}

          {type === 'journal_prompt' && (
            <div className="space-y-2">
              <Label>{t('suggestResourceDialog.promptLabel')}</Label>
              <Select value={target} onValueChange={(v) => { setTarget(v); setCustomPrompt(''); }}>
                <SelectTrigger>
                  <SelectValue placeholder={t('suggestResourceDialog.promptPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {JOURNAL_PROMPTS.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder={t('suggestResourceDialog.customPromptPlaceholder')}
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value.slice(0, 200))}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label className="flex items-center gap-1.5">
              <Heart className="h-3.5 w-3.5 text-primary" />
              {t('suggestResourceDialog.noteLabel')}
            </Label>
            <Textarea
              placeholder={t('suggestResourceDialog.notePlaceholder')}
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, 280))}
              rows={3}
            />
            <p className="text-[11px] text-muted-foreground text-right">{note.length} / 280</p>
          </div>
        </div>
        ) : draft && (
          <div className="space-y-3 py-2" aria-live="polite">
            <p className="text-sm text-muted-foreground">
              {t('suggestResourceDialog.reviewIntro', { name: clientName, defaultValue: 'This is how {{name}} will see it. Nothing is sent until you press Send.' })}
            </p>
            <div className="rounded-2xl border border-primary/20 bg-primary/[0.04] p-4 space-y-2">
              <p className="eyebrow text-primary">{t('suggestResourceDialog.previewFrom', 'From your therapist')}</p>
              <p className="font-display text-lg text-foreground leading-snug">{draft.title}</p>
              {type === 'journal_prompt' && <p className="text-sm text-foreground/80 italic">“{draft.detail}”</p>}
              {draft.url && <a href={draft.url} target="_blank" rel="noopener noreferrer" className="block truncate text-sm text-primary underline underline-offset-4">{draft.url}</a>}
              {note.trim() && <p className="text-sm text-foreground/80 border-l-2 border-primary/40 pl-3">{note.trim()}</p>}
              <div className="rounded-xl bg-background/70 p-3 space-y-1">
                <p className="text-xs font-medium text-foreground">{t('suggestResourceDialog.whatTheyDo', 'What they will be asked to do')}</p>
                <p className="text-sm text-foreground/80">
                  {type === 'journal_prompt' ? t('suggestResourceDialog.doJournal', 'Write a short journal entry answering this prompt, then save it.')
                    : type === 'external_link' ? t('suggestResourceDialog.doLink', 'Open this link, then mark it done and leave you a note.')
                    : type === 'custom' ? t('suggestResourceDialog.doCustom', 'Try this in their own time, then mark it done and leave you a note.')
                    : t('suggestResourceDialog.doTool', 'Open “{{label}}” in Theralink, follow its steps, then mark it done.', { label: draft.detail })}
                </p>
                {previewPath && (
                  <a href={previewPath} target="_blank" rel="noopener noreferrer" className="inline-block text-sm text-primary underline underline-offset-4">
                    {t('suggestResourceDialog.tryIt', 'Go through it yourself first (opens in a new tab)')}
                  </a>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {typeLabel(type)} · {t('suggestResourceDialog.previewWhere', 'Shows on their home screen and in My therapist')}
              </p>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-2">
          {!reviewing ? (
            <>
              <Button variant="ghost" onClick={() => onOpenChange(false)}>{t('suggestResourceDialog.cancel')}</Button>
              <Button onClick={() => setReviewing(true)} disabled={!canSubmit}>
                {t('suggestResourceDialog.review', 'Review before sending')}
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" className="gap-1.5" onClick={() => setReviewing(false)} disabled={submitting}>
                <ArrowLeft className="h-4 w-4" /> {t('suggestResourceDialog.edit', 'Edit')}
              </Button>
              <Button className="gap-1.5" onClick={handleSubmit} disabled={!canSubmit}>
                <Send className="h-4 w-4" />
                {submitting ? t('suggestResourceDialog.sending') : t('suggestResourceDialog.sendTo', { name: clientName, defaultValue: 'Send to {{name}}' })}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
