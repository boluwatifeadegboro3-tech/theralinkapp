import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';
import { useState, useEffect } from 'react';
import { safeHttpUrl } from '@/lib/safeUrl';
import { FileText, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState } from '@/components/common/EmptyState';
import {
  Sheet as Dialog,
  SheetContent,
  SheetDescription as DialogDescription,
  SheetFooter as DialogFooter,
  SheetHeader as DialogHeader,
  SheetTitle as DialogTitle,
  SheetTrigger as DialogTrigger,
} from '@/components/ui/sheet';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Track, Skill } from './types';
import type { ShareWithClientInput } from '@/lib/shareWithClient';
import { SelectGroup, SelectLabel } from '@/components/ui/select';
import { assignableOptions } from '@/config/assignableItems';
import { LIBRARY_GUIDES } from '@/config/libraryGuides';
import { assignmentRoute } from '@/lib/assignmentRoutes';
import { normaliseResourceUrl } from './SuggestResourceDialog';
import { ArrowLeft } from 'lucide-react';
import { dateLanguage } from '@/lib/dateFormat';

/** The little this dialog needs to know about a client. */
export interface AssignableClient { client_user_id: string; profile: { nickname?: string | null } }

interface CreateAssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeClients: AssignableClient[];
  tracks: Track[];
  skills: Skill[];
  onCreateAssignment: (data: ShareWithClientInput) => Promise<void>;
  isCreating: boolean;
  hideTrigger?: boolean;
  defaultClientIds?: string[];
  /** Opened for one client: the client picker is hidden. */
  singleClient?: boolean;
}

export function CreateAssignmentDialog({
  open,
  onOpenChange,
  activeClients,
  tracks,
  skills,
  onCreateAssignment,
  isCreating,
  hideTrigger,
  defaultClientIds,
  singleClient,
}: CreateAssignmentDialogProps) {
  const { t } = useTranslation('therapist');
  const say = useSay();
  const { t: tTools } = useTranslation('tools');
  // Every Toolkit exercise a client can open directly.
  const hubSections = tTools('allToolsHub.sections', { returnObjects: true }) as Record<string, { label?: string; tools?: Record<string, { title?: string }> }>;
  const TOOL_GROUPS = Object.entries(hubSections && typeof hubSections === 'object' ? hubSections : {})
    .filter(([id, sec]) => id !== 'assessments' && sec?.tools)
    .map(([id, sec]) => ({ id, label: sec.label ?? id, tools: Object.entries(sec.tools ?? {}).map(([toolId, tool]) => ({ id: toolId, label: tool?.title ?? toolId })) }));
  const [selectedClientIds, setSelectedClientIds] = useState<Set<string>>(new Set());
  const [type, setType] = useState('');
  const [itemId, setItemId] = useState('');
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [target, setTarget] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  // Compose first, then review exactly what each client will receive.
  const [reviewing, setReviewing] = useState(false);
  const resourceUrl = normaliseResourceUrl(linkUrl);
  const linkInvalid = !!linkUrl.trim() && !resourceUrl;

  // Sync default selection when dialog opens
  useEffect(() => {
    if (open && defaultClientIds && defaultClientIds.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets local selection from a prop default whenever the dialog opens; a key-based remount would need changing where this dialog is rendered, out of scope here
      setSelectedClientIds(new Set(defaultClientIds));
    }
  }, [open, defaultClientIds]);


  const allSelected = activeClients.length > 0 && activeClients.every(c => selectedClientIds.has(c.client_user_id));

  const toggleClient = (id: string) => {
    setSelectedClientIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedClientIds(new Set());
    } else {
      setSelectedClientIds(new Set(activeClients.map(c => c.client_user_id)));
    }
  };

  const resetForm = () => {
    setSelectedClientIds(new Set());
    setType('');
    setItemId('');
    setTitle('');
    setInstructions('');
    setDueDate('');
    setTarget('');
    setLinkUrl('');
    setReviewing(false);
  };

  const handleSubmit = async () => {
    await onCreateAssignment({
      clientIds: Array.from(selectedClientIds),
      type: type === 'tool' ? 'skill' : type || 'custom',
      suggestionType: type === 'tool' ? 'skill' : null,
      itemId,
      title,
      instructions,
      dueDate,
      target: target || undefined,
      resourceUrl,
    });
    resetForm();
  };

  const { read } = useReading();
  /** Names of Theralink's own exercises, courses and reads. */
  const name = (english: string) => { const said = say(english); return said === english ? read(english) : said; };
  const count = selectedClientIds.size;
  // People are always named, never called "client".
  const selectedNames = activeClients
    .filter((c) => selectedClientIds.has(c.client_user_id))
    .map((c) => c.profile.nickname || '')
    .filter(Boolean);
  const unnamed = count - selectedNames.length;
  if (unnamed > 0) selectedNames.push(say(unnamed === 1 ? '1 person' : '{{people}} people', { people: unnamed }));
  const namesText = selectedNames.length <= 2
    ? (selectedNames.length === 2 ? say('{{names}} and {{last}}', { names: selectedNames[0], last: selectedNames[1] }) : selectedNames.join(''))
    : say('{{names}} and {{last}}', { names: selectedNames.slice(0, -1).join(', '), last: selectedNames[selectedNames.length - 1] });
  const sheetTitle = count === 0
    ? t('assignments.shareTitleNone', 'Share something')
    : t('assignments.shareTitleNamed', { names: namesText, defaultValue: 'Share with {{names}}' });
  const guide = type === 'library_guide' ? LIBRARY_GUIDES.find((g) => g.id === target) : undefined;
  const tryPath = type && type !== 'custom' && type !== 'external_link' && (target || itemId)
    ? assignmentRoute({
        assignment_type: type === 'tool' ? 'skill' : type,
        assignment_id: itemId || null,
        suggestion_type: type === 'tool' ? 'skill' : type === 'journal_prompt' ? 'journal_prompt' : null,
        suggestion_target: target || null,
        title,
        instructions,
      })
    : null;
  const canSend = !isCreating && count > 0 && !!title.trim() && !linkInvalid && !(type === 'external_link' && !resourceUrl) && !(type === 'tool' && !target);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {!hideTrigger && (
        <DialogTrigger asChild>
          <Button size="sm">
            <FileText className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">{t('assignments.create')}</span>
            <span className="sm:hidden">{t('assignments.assignShort')}</span>
          </Button>
        </DialogTrigger>
      )}

      <SheetContent side="right" className="w-full sm:max-w-lg flex flex-col gap-0 p-0 bg-background">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border/60 text-left">
          <DialogTitle className="text-xl font-semibold tracking-tight">{sheetTitle}</DialogTitle>
          <DialogDescription>
            {t('assignments.shareDescription', 'An exercise, a read, a link or anything in your own words. They are notified straight away and reminded before the due date.')}
          </DialogDescription>
        </DialogHeader>
        {reviewing ? (
          <div className="flex-1 overflow-y-auto space-y-4 px-6 py-5" aria-live="polite">
            <p className="text-sm text-muted-foreground">{t('assignments.reviewIntroNamed', { names: namesText, defaultValue: 'This is what {{names}} will see. Nothing is sent until you press Send.' })}</p>
            <div className="rounded-2xl border border-primary/20 bg-primary/[0.04] p-4 space-y-2">
              <p className="eyebrow text-primary">{t('assignments.previewFrom', 'From your therapist')}</p>
              <p className="font-display text-lg leading-snug text-foreground">{title.trim()}</p>
              {instructions.trim() && <p className="whitespace-pre-line text-sm text-foreground/80">{instructions.trim()}</p>}
              {safeHttpUrl(resourceUrl) && <a href={safeHttpUrl(resourceUrl)!} target="_blank" rel="noopener noreferrer" className="block truncate text-sm text-primary underline underline-offset-4">{resourceUrl}</a>}
              {dueDate && <p className="text-xs text-muted-foreground">{t('assignments.previewDue', 'Due {{date}}', { date: new Date(dueDate + 'T00:00:00').toLocaleDateString(dateLanguage()) })}</p>}
            </div>
            {guide && (
              <article aria-label={read(guide.title)} className="space-y-3 rounded-2xl border border-border bg-card p-4">
                <p className="text-xs font-medium text-muted-foreground">{t('assignments.previewRead', 'The read · {{minutes}} min', { minutes: guide.minutes })}</p>
                <p className="text-sm leading-relaxed text-foreground">{read(guide.summary)}</p>
                {guide.sections.map((sec) => (
                  <section key={sec.heading} className="space-y-1">
                    <h3 className="text-sm font-semibold text-foreground">{read(sec.heading)}</h3>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/80">{read(sec.body)}</p>
                  </section>
                ))}
              </article>
            )}
            {!guide && tryPath && (
              <a href={tryPath} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline underline-offset-4">
                {t('assignments.openToCheck', 'Open it to see exactly what they will do')}
              </a>
            )}
            <div>
              <p className="text-xs font-medium text-muted-foreground">{t('assignments.previewRecipients', 'Sending to')}</p>
              <p className="text-sm text-foreground">{namesText}</p>
            </div>
          </div>
        ) : (
        <div className="flex-1 overflow-y-auto space-y-5 px-6 py-5">

          {/* Multi-client selector */}
          <div className={singleClient ? 'hidden' : 'space-y-2'}>
            <div className="flex items-center justify-between">
              <Label>{t('assignments.whoGetsIt', 'Who gets it')}</Label>
              <div className="flex items-center gap-3">
                {count > 0 && (
                  <span className="text-xs text-muted-foreground font-medium">
                    {namesText}
                  </span>
                )}
                <button
                  type="button"
                  onClick={toggleAll}
                  className="text-xs text-primary hover:underline"
                >
                  {allSelected ? t('assignments.deselectAll') : t('assignments.selectAll')}
                </button>
              </div>
            </div>

            {activeClients.length === 0 ? (
              <EmptyState title={t('assignments.noActiveClients')} compact />
            ) : (
              <ScrollArea className="h-48 border border-border/60 rounded-xl bg-card">
                <div className="p-1">
                  {activeClients.map((client) => {
                    const selected = selectedClientIds.has(client.client_user_id);
                    const initials = (client.profile.nickname || 'C').slice(0, 2).toUpperCase();
                    return (
                      <div
                        key={client.client_user_id}
                        onClick={() => toggleClient(client.client_user_id)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer transition-colors select-none ${
                          selected
                            ? 'bg-primary/10 text-primary'
                            : 'hover:bg-muted'
                        }`}
                      >
                        {/* Custom SVG indicator. avoids React #185 depth error */}
                        <div className={`h-4 w-4 shrink-0 rounded-sm border flex items-center justify-center transition-colors ${
                          selected ? 'bg-primary border-primary' : 'border-input'
                        }`}>
                          {selected && (
                            <svg viewBox="0 0 10 8" className="h-2.5 w-2.5 fill-primary-foreground">
                              <path d="M1 4l2.5 2.5L9 1" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </div>
                        {/* Avatar */}
                        <div className="h-6 w-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-semibold shrink-0">
                          {initials}
                        </div>
                        <span className="text-sm font-medium truncate">
                          {client.profile.nickname || t('assignments.clientFallback')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </div>

          <div className="space-y-2">
            <Label>{t('assignments.assignmentType')}</Label>
            <Select value={type} onValueChange={(v) => { setType(v); setItemId(''); setTarget(''); }}>
              <SelectTrigger aria-label={t('assignments.assignmentType')}>
                <SelectValue placeholder={t('assignments.selectTypePlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tool">{t('assignments.typeTool', 'Toolkit exercise')}</SelectItem>
                <SelectItem value="track">{t('assignments.typeTrack')}</SelectItem>
                <SelectItem value="module">{t('assignments.typeModule')}</SelectItem>
                <SelectItem value="skill">{t('assignments.typeSkillPractice')}</SelectItem>
                <SelectItem value="moment">{t('assignments.typeMoment', 'Right Now moment')}</SelectItem>
                <SelectItem value="assessment">{t('assignments.typeAssessment', 'Check-up questionnaire')}</SelectItem>
                <SelectItem value="library_guide">{t('assignments.typeLibraryGuide', 'Library read')}</SelectItem>
                <SelectItem value="journal_prompt">{t('assignments.typeJournalPrompt')}</SelectItem>
                <SelectItem value="external_link">{t('assignments.typeExternalLink', 'Outside link (video, article, podcast)')}</SelectItem>
                <SelectItem value="custom">{t('assignments.typeCustom')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {type === 'tool' && (
            <div className="space-y-2">
              <Label>{t('assignments.chooseTool', 'Choose an exercise')}</Label>
              <Select value={target} onValueChange={(val) => { setTarget(val); const tool = TOOL_GROUPS.flatMap((g) => g.tools).find((x) => x.id === val); if (tool) setTitle(tool.label); }}>
                <SelectTrigger aria-label={t('assignments.chooseTool', 'Choose an exercise')}><SelectValue placeholder={t('assignments.chooseItemPlaceholder', 'Pick one')} /></SelectTrigger>
                <SelectContent>
                  {TOOL_GROUPS.map((group) => (
                    <SelectGroup key={group.id}>
                      <SelectLabel className="text-xs text-muted-foreground">{name(group.label)}</SelectLabel>
                      {group.tools.map((tool) => <SelectItem key={`${group.id}-${tool.id}`} value={tool.id}>{name(tool.label)}</SelectItem>)}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {type === 'track' && (
            <div className="space-y-2">
              <Label>{t('assignments.selectTrack')}</Label>
              <Select
                value={itemId}
                onValueChange={(val) => {
                  setItemId(val);
                  const track = tracks.find(t => t.id === val);
                  if (track) setTitle(t('assignments.completeTrackPrefix', { name: track.name }));
                }}
              >
                <SelectTrigger aria-label={t('assignments.selectTrack')}>
                  <SelectValue placeholder={t('assignments.chooseTrackPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {tracks.map((track) => (
                    <SelectItem key={track.id} value={track.id}>
                      {name(track.name)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {assignableOptions(type).length > 0 && (
            <div className="space-y-2">
              <Label>{t('assignments.chooseItem', 'Choose what to assign')}</Label>
              <Select
                value={target}
                onValueChange={(val) => {
                  setTarget(val);
                  const opt = assignableOptions(type).find(o => o.id === val);
                  if (opt) setTitle(opt.label);
                }}
              >
                <SelectTrigger aria-label={t('assignments.chooseItem', 'Choose what to assign')}>
                  <SelectValue placeholder={t('assignments.chooseItemPlaceholder', 'Pick one')} />
                </SelectTrigger>
                <SelectContent>
                  {assignableOptions(type).map((o) => (
                    <SelectItem key={o.id} value={o.id}>{name(o.label)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {type === 'skill' && (
            <div className="space-y-2">
              <Label>{t('assignments.selectSkill')}</Label>
              <Select
                value={itemId}
                onValueChange={(val) => {
                  setItemId(val);
                  const skill = skills.find(s => s.id === val);
                  if (skill) setTitle(t('assignments.practiceSkillPrefix', { name: skill.name }));
                }}
              >
                <SelectTrigger aria-label={t('assignments.selectSkill')}>
                  <SelectValue placeholder={t('assignments.chooseSkillPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {skills.map((skill) => (
                    <SelectItem key={skill.id} value={skill.id}>
                      {name(skill.name)} ({name(skill.category)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="assign-title">{t('assignments.titleLabel')}</Label>
            <Input
              id="assign-title"
              placeholder={t('assignments.titlePlaceholder')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assign-link">
              {type === 'external_link' ? t('assignments.linkLabel', 'Web link') : t('assignments.linkOptionalLabel', 'Add a web link (optional)')}
            </Label>
            <Input id="assign-link" type="url" inputMode="url" placeholder="https://" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} aria-invalid={linkInvalid} />
            {linkInvalid && <p className="text-xs text-destructive">{t('assignments.linkInvalid', 'Enter a full web address, like https://example.com')}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="assign-instructions">{t('assignments.instructionsLabel')}</Label>
            <Textarea
              id="assign-instructions"
              placeholder={t('assignments.instructionsPlaceholder')}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assign-due">{t('assignments.dueDateOptional')}</Label>
            <Input
              id="assign-due"
              min={new Date().toISOString().slice(0, 10)}
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">{t('assignments.dueReminderHint', 'With a due date, your client gets one reminder the day before.')}</p>
          </div>
        </div>
        )}
        <DialogFooter className="px-6 py-4 border-t border-border/60 gap-2 sm:gap-2">
          <Button
            variant="outline"
            onClick={() => {
              resetForm();
              onOpenChange(false);
            }}
          >
            {t('assignments.cancel')}
          </Button>
          {reviewing ? (
            <Button variant="ghost" className="gap-1.5" onClick={() => setReviewing(false)} disabled={isCreating}>
              <ArrowLeft className="h-4 w-4" /> {t('assignments.edit', 'Edit')}
            </Button>
          ) : (
            <Button variant="outline" onClick={() => setReviewing(true)} disabled={!canSend}>
              {t('assignments.preview', 'Preview')}
            </Button>
          )}
          <Button onClick={handleSubmit} disabled={!canSend}>
            {isCreating ? t('assignments.creating') : t('assignments.send', 'Send')}
          </Button>
        </DialogFooter>
      </SheetContent>
    </Dialog>
  );
}
