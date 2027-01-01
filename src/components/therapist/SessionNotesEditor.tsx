import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Tag, ListTodo, Target, Save, CalendarIcon, RefreshCw, Flag } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { format } from '@/lib/dateFormat';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { PracticeSuggestions } from './PracticeSuggestions';
import { useSay } from '@/i18n/plain';

interface SessionNotesEditorProps {
  therapistId: string;
  clientId: string;
  /** Used only to pre-fill the optional "flag a concern" confirmation offered after saving a Crisis Session note — never sent anywhere on its own. */
  clientName?: string;
  onSave?: () => void;
  /** False for clients without a Theralink account: nothing can be sent to them. */
  canSendPractices?: boolean;
  /**
   * Called when the therapist accepts the post-save offer to also flag a
   * concern for a note tagged 'crisis' (Task 2's tie-in to Task 1). This
   * component never writes risk_flags itself — it only hands the draft
   * note up so the caller can open the shared FlagConcernDialog, which is
   * what actually performs the write, exactly as it does from
   * ClientDetailSheet/TherapistWorkspace's own "Flag a concern" button.
   */
  onRequestFlagConcern?: (draftNote: string) => void;
  /** Says whether a note is typed but not saved, so leaving can ask first. */
  onDirtyChange?: (dirty: boolean) => void;
}

export const SessionNotesEditor = ({ therapistId, clientId, clientName, onSave, onRequestFlagConcern, onDirtyChange, canSendPractices = true }: SessionNotesEditorProps) => {
  const say = useSay();
  const [savedNoteForSuggestions, setSavedNoteForSuggestions] = useState<string | null>(null);
  const { t, i18n } = useTranslation('therapist');

  const SESSION_TYPES = [
    { value: 'initial', label: t('sessionNotes.initial') },
    { value: 'follow-up', label: t('sessionNotes.followUp') },
    { value: 'crisis', label: t('sessionNotes.crisis') },
    { value: 'check-in', label: t('sessionNotes.checkIn') },
    { value: 'review', label: t('sessionNotes.review') },
  ];

  const QUICK_THEMES = [
    t('sessionNotes.themes.anxiety'),
    t('sessionNotes.themes.depression'),
    t('sessionNotes.themes.stress'),
    t('sessionNotes.themes.relationships'),
    t('sessionNotes.themes.selfWorth'),
    t('sessionNotes.themes.copingSkills'),
    t('sessionNotes.themes.progress'),
    t('sessionNotes.themes.setback'),
    t('sessionNotes.themes.insight'),
    t('sessionNotes.themes.goalSetting'),
    t('sessionNotes.themes.boundaryWork'),
    t('sessionNotes.themes.mindfulness'),
    t('sessionNotes.themes.sleepIssues'),
    t('sessionNotes.themes.workStress'),
  ];

  const [sessionType, setSessionType] = useState('follow-up');
  const [sessionDate, setSessionDate] = useState<Date>(new Date());
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [noteMode, setNoteMode] = useState<'free' | 'soap'>('soap');
  const [openRow, setOpenRow] = useState<'themes' | 'actions' | 'focus' | null>(null);
  const [noteContent, setNoteContent] = useState('');
  // SOAP fields
  const [soapS, setSoapS] = useState('');
  const [soapO, setSoapO] = useState('');
  const [soapA, setSoapA] = useState('');
  const [soapP, setSoapP] = useState('');
  const [themes, setThemes] = useState<string[]>([]);
  const [newTheme, setNewTheme] = useState('');
  const [actionItems, setActionItems] = useState<string[]>([]);
  const [newActionItem, setNewActionItem] = useState('');
  const [nextFocus, setNextFocus] = useState('');
  const [saving, setSaving] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [crisisFlagPromptOpen, setCrisisFlagPromptOpen] = useState(false);
  const [lastSavedCrisisDraft, setLastSavedCrisisDraft] = useState('');

  const buildNoteContent = () => {
    if (noteMode === 'free') return noteContent;
    const parts: string[] = [];
    if (soapS.trim()) parts.push(`S (Subjective):\n${soapS.trim()}`);
    if (soapO.trim()) parts.push(`O (Objective):\n${soapO.trim()}`);
    if (soapA.trim()) parts.push(`A (Assessment):\n${soapA.trim()}`);
    if (soapP.trim()) parts.push(`P (Plan):\n${soapP.trim()}`);
    return parts.join('\n\n');
  };

  // Matches handleSave's own validation below: a session note is "there"
  // if it has free-text/SOAP content OR any of themes/action items/next
  // focus — a therapist who records a session purely via theme tags or
  // action items (no typed paragraph) must still be able to save.
  const hasAnyContent =
    buildNoteContent().trim().length > 0 ||
    themes.length > 0 ||
    actionItems.length > 0 ||
    nextFocus.trim().length > 0;
  useEffect(() => { onDirtyChange?.(hasAnyContent); }, [hasAnyContent, onDirtyChange]);

  const toggleTheme = (theme: string) => {
    setThemes(prev =>
      prev.includes(theme)
        ? prev.filter(t => t !== theme)
        : [...prev, theme]
    );
  };

  const addCustomTheme = () => {
    const trimmed = newTheme.trim();
    if (trimmed && !themes.includes(trimmed)) {
      setThemes(prev => [...prev, trimmed]);
    }
    setNewTheme('');
  };

  const addActionItem = () => {
    if (newActionItem.trim()) {
      setActionItems(prev => [...prev, newActionItem.trim()]);
      setNewActionItem('');
    }
  };

  const removeActionItem = (index: number) => {
    setActionItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleDraftWithAI = async () => {
    setDrafting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/draft-session-note`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            clientId,
            sessionType,
            themes,
            language: i18n.language,
            previousNotes: noteContent || undefined,
            format: noteMode === 'soap' ? 'soap' : 'free',
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || say('Failed to generate draft'));

      if (data.declined) {
        toast({ title: data.message || t('sessionNotes.aiSharingDeclinedFallback'), variant: 'destructive' });
        return;
      }

      if (noteMode === 'soap' && data.soap) {
        setSoapS(data.soap.subjective || '');
        setSoapO(data.soap.objective || '');
        setSoapA(data.soap.assessment || '');
        setSoapP(data.soap.plan || '');
        toast({ title: t('sessionNotes.soapDraftReady') });
      } else if (data.draft) {
        setNoteContent(data.draft);
        toast({ title: t('sessionNotes.aiDraftReady') });
      }
    } catch (error: any) {
      console.error('Draft error:', error);
      toast({ title: error.message || t('sessionNotes.draftFailedFallback'), variant: 'destructive' });
    } finally {
      setDrafting(false);
    }
  };

  const handleSave = async () => {
    const content = buildNoteContent();
    if (!hasAnyContent) {
      toast({ title: t('sessionNotes.errorEmpty'), variant: 'destructive' });
      return;
    }

    const wasCrisis = sessionType === 'crisis';
    // Built before any state resets below, so the "flag a concern" draft
    // (if offered) reflects exactly what was just saved.
    const crisisDraft = [content, themes.length > 0 ? say('Themes: {{themes}}', { themes: themes.join(', ') }) : '']
      .filter(Boolean)
      .join('\n\n')
      .trim();

    setSaving(true);
    try {
      const { error } = await supabase
        .from('therapist_session_notes')
        .insert({
          therapist_id: therapistId,
          client_id: clientId,
          session_type: sessionType,
          session_date: format(sessionDate, 'yyyy-MM-dd'),
          content: content || '',
          note_content: content || '',
          key_themes: themes,
          action_items: actionItems,
          next_session_focus: nextFocus || null,
        });

      if (error) throw error;

      toast({ title: t('sessionNotes.saved') });
      if (canSendPractices && !wasCrisis) setSavedNoteForSuggestions([content, themes.join('. '), actionItems.join('. '), nextFocus].filter(Boolean).join('\n'));
      setNoteContent('');
      setSoapS(''); setSoapO(''); setSoapA(''); setSoapP('');
      setThemes([]);
      setActionItems([]);
      setNextFocus('');
      setSessionType('follow-up');
      setSessionDate(new Date());
      onSave?.();

      // Offer — never silently fire — to also raise a risk flag when this
      // note was tagged Crisis Session. The therapist can decline and the
      // note stays saved as labeled either way.
      if (wasCrisis && onRequestFlagConcern) {
        setLastSavedCrisisDraft(crisisDraft);
        setCrisisFlagPromptOpen(true);
      }
    } catch (error) {
      console.error('Error saving session notes:', error);
      toast({ title: t('sessionNotes.saveFailed'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const rowBtn = 'flex w-full items-center justify-between gap-3 border-b border-border py-3 text-left text-[14px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  const rowSummary = 'min-w-0 truncate text-[13px] text-muted-foreground';
  const SOAP_FIELDS = [
    { key: 'S', label: t('sessionNotes.soap.s', 'What they said'), hint: t('sessionNotes.soap.sHint', 'Their words, how the week felt…'), value: soapS, setter: setSoapS },
    { key: 'O', label: t('sessionNotes.soap.o', 'What you noticed'), hint: t('sessionNotes.soap.oHint', 'Presentation, affect, engagement…'), value: soapO, setter: setSoapO },
    { key: 'A', label: t('sessionNotes.soap.a', 'Your assessment'), hint: t('sessionNotes.soap.aHint', 'Progress, risk, formulation…'), value: soapA, setter: setSoapA },
    { key: 'P', label: t('sessionNotes.soap.p', 'Plan'), hint: t('sessionNotes.soap.pHint', 'Next steps, interventions…'), value: soapP, setter: setSoapP },
  ];
  const hasDraft = noteMode === 'free' ? !!noteContent : !!(soapS || soapO || soapA || soapP);

  return (
    <section aria-labelledby="todays-note-title" className="space-y-2.5">
      {savedNoteForSuggestions && (
        <PracticeSuggestions
          therapistId={therapistId}
          clientId={clientId}
          clientName={clientName}
          note={savedNoteForSuggestions}
          onDone={() => setSavedNoteForSuggestions(null)}
        />
      )}
      <div className="flex items-baseline justify-between gap-3 px-1">
        <h2 id="todays-note-title" className="font-display text-[23px] leading-tight text-foreground">
          {t('sessionNotes.todayLead', "Today's")} <span className="italic font-light text-sage">{t('sessionNotes.todayTail', 'note')}</span>
        </h2>
        <button
          type="button"
          onClick={handleDraftWithAI}
          disabled={drafting}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[12.5px] font-semibold text-forest hover:bg-muted/60 disabled:opacity-60"
        >
          {drafting ? <BrandLoader className="h-3.5 w-3.5" /> : <TheralinkMark className="h-3.5 w-3.5" />}
          {drafting ? t('sessionNotes.drafting', 'Drafting…') : hasDraft ? t('sessionNotes.redraft', 'Re-draft with AI') : t('sessionNotes.draftWithAi', 'Draft with AI')}
          {hasDraft && !drafting && <RefreshCw className="h-3 w-3 opacity-50" aria-hidden="true" />}
        </button>
      </div>
      <p className="px-1 text-[13.5px] text-muted-foreground">{t('sessionNotes.draftHint', 'Drafted from their check-ins and goals. Edit before saving.')}</p>

      <div className="rounded-[18px] border border-card-border bg-card p-4">
        {/* Type + date side by side */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span id="note-type-label" className="mb-1 block px-1 text-[11px] text-muted-foreground">{t('sessionNotes.typeShort', 'Type')}</span>
            <Select value={sessionType} onValueChange={setSessionType}>
              <SelectTrigger aria-labelledby="note-type-label" className="h-11 rounded-[14px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SESSION_TYPES.map(type => (
                  <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <span className="mb-1 block px-1 text-[11px] text-muted-foreground">{t('sessionNotes.dateShort', 'Date')}</span>
            <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="h-11 w-full justify-start rounded-[14px] text-left font-normal" aria-label={t('sessionNotes.sessionDate')}>
                  <CalendarIcon className="mr-2 h-4 w-4 opacity-50" aria-hidden="true" />
                  {format(sessionDate, 'd MMM yyyy')}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="single"
                  selected={sessionDate}
                  onSelect={(date) => { if (date) { setSessionDate(date); setDatePickerOpen(false); } }}
                  disabled={(date) => date > new Date()}
                  autoFocus
                  className={cn('p-3 pointer-events-auto')}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* SOAP or free text */}
        <div className="mt-3 grid grid-cols-2 rounded-full bg-muted p-1" role="group" aria-label={t('sessionNotes.content')}>
          {(['soap', 'free'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={noteMode === mode}
              onClick={() => setNoteMode(mode)}
              className={`rounded-full py-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${noteMode === mode ? 'bg-card text-forest shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {mode === 'soap' ? 'SOAP' : t('sessionNotes.freeText', 'Free text')}
            </button>
          ))}
        </div>

        {noteMode === 'free' ? (
          <Textarea
            aria-label={t('sessionNotes.content')}
            placeholder={t('sessionNotes.notesPlaceholder')}
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            rows={8}
            className="mt-3 resize-y rounded-[14px] text-[15px] leading-relaxed"
          />
        ) : (
          <div className="mt-1">
            {SOAP_FIELDS.map(({ key, label, hint, value, setter }) => (
              <div key={key} className="mt-3 flex items-start gap-2.5">
                <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] bg-forest text-[13px] font-bold text-white">{key}</span>
                <div className="min-w-0 flex-1">
                  <label htmlFor={`soap-${key}`} className="block text-[13px] font-semibold text-foreground">{label}</label>
                  <Textarea
                    id={`soap-${key}`}
                    placeholder={hint}
                    value={value}
                    onChange={(e) => setter(e.target.value)}
                    rows={2}
                    className="mt-1 min-h-[56px] resize-y rounded-xl text-[14px] leading-relaxed"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Themes, practice and next focus fold into rows */}
        <div className="mt-3 border-t border-border">
          <button type="button" className={rowBtn} aria-expanded={openRow === 'themes'} onClick={() => setOpenRow(openRow === 'themes' ? null : 'themes')}>
            <span className="flex items-center gap-2"><Tag className="h-4 w-4 text-muted-foreground" aria-hidden="true" />{t('sessionNotes.themesShort', 'Themes')}</span>
            <span className={rowSummary}>{themes.length ? themes.join(', ') : t('sessionNotes.addShort', '+ Add')} ›</span>
          </button>
          {openRow === 'themes' && (
            <div className="space-y-2 border-b border-border py-3">
              <div className="flex flex-wrap gap-1.5">
                {[...QUICK_THEMES, ...themes.filter(theme => !QUICK_THEMES.includes(theme))].map(theme => (
                  <button
                    key={theme}
                    type="button"
                    aria-pressed={themes.includes(theme)}
                    onClick={() => toggleTheme(theme)}
                    className={`rounded-full px-2.5 py-1 text-[12.5px] font-medium transition-colors ${themes.includes(theme) ? 'bg-forest text-white' : 'bg-muted text-foreground hover:bg-muted/70'}`}
                  >
                    {theme}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  aria-label={t('sessionNotes.customThemePlaceholder')}
                  placeholder={t('sessionNotes.customThemePlaceholder')}
                  value={newTheme}
                  onChange={(e) => setNewTheme(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomTheme())}
                  className="h-10 text-sm"
                />
                <Button type="button" size="icon" variant="outline" className="h-10 w-10 shrink-0" onClick={addCustomTheme} aria-label={t('sessionNotes.addCustomThemeAria')}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          <button type="button" className={rowBtn} aria-expanded={openRow === 'actions'} onClick={() => setOpenRow(openRow === 'actions' ? null : 'actions')}>
            <span className="flex items-center gap-2"><ListTodo className="h-4 w-4 text-muted-foreground" aria-hidden="true" />{t('sessionNotes.practiceFor', 'Practice for {{name}}', { name: clientName || t('clientDetail.clientFallback') })}</span>
            <span className={rowSummary}>{actionItems.length ? t('sessionNotes.itemsCount', { count: actionItems.length, defaultValue: '{{count}} added' }) : t('sessionNotes.addShort', '+ Add')} ›</span>
          </button>
          {openRow === 'actions' && (
            <div className="space-y-2 border-b border-border py-3">
              <div className="flex gap-2">
                <Input
                  aria-label={t('sessionNotes.actionItemPlaceholder')}
                  placeholder={t('sessionNotes.actionItemPlaceholder')}
                  value={newActionItem}
                  onChange={(e) => setNewActionItem(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addActionItem()}
                  className="h-10 text-sm"
                />
                <Button type="button" size="icon" variant="outline" className="h-10 w-10 shrink-0" onClick={addActionItem} aria-label={t('sessionNotes.addActionItemAria')}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {actionItems.map((item, index) => (
                <div key={index} className="flex items-center justify-between gap-2 rounded-xl bg-muted/50 px-3 py-2 text-sm">
                  <span className="min-w-0 break-words">{item}</span>
                  <Button variant="ghost" size="sm" onClick={() => removeActionItem(index)} className="h-7 w-7 shrink-0 p-0 text-muted-foreground hover:text-destructive" aria-label={t('sessionNotes.removeItemAria', 'Remove {{item}}', { item })}>×</Button>
                </div>
              ))}
            </div>
          )}

          <button type="button" className={rowBtn} aria-expanded={openRow === 'focus'} onClick={() => setOpenRow(openRow === 'focus' ? null : 'focus')}>
            <span className="flex items-center gap-2"><Target className="h-4 w-4 text-muted-foreground" aria-hidden="true" />{t('sessionNotes.focusNextTime', 'Focus next time')}</span>
            <span className={rowSummary}>{nextFocus.trim() || t('sessionNotes.addShort', '+ Add')} ›</span>
          </button>
          {openRow === 'focus' && (
            <div className="border-b border-border py-3">
              <Input
                aria-label={t('sessionNotes.nextFocus')}
                placeholder={t('sessionNotes.nextFocusPlaceholder')}
                value={nextFocus}
                onChange={(e) => setNextFocus(e.target.value)}
                className="h-10 text-sm"
              />
            </div>
          )}
        </div>

        <Button onClick={handleSave} disabled={saving || !hasAnyContent} className="mt-4 h-[46px] w-full rounded-full text-[14.5px] font-semibold">
          <Save className="mr-2 h-4 w-4" aria-hidden="true" />
          {saving ? t('sessionNotes.saving') : t('sessionNotes.saveNote', 'Save note')}
        </Button>
      </div>

      {/* Crisis Session tie-in to "Flag a concern" (Task 1). Always an
          explicit offer the therapist can decline — never fires on its
          own. Accepting hands the draft note up to the caller, which
          opens the shared FlagConcernDialog (the only place that actually
          writes risk_flags); this component performs no write itself. */}
      <AlertDialog open={crisisFlagPromptOpen} onOpenChange={setCrisisFlagPromptOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Flag className="h-4 w-4 text-destructive" />
              {t('sessionNotes.crisisFlagPrompt.title')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('sessionNotes.crisisFlagPrompt.description', { name: clientName || t('clientDetail.clientFallback') })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('sessionNotes.crisisFlagPrompt.notNow')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => onRequestFlagConcern?.(lastSavedCrisisDraft)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t('sessionNotes.crisisFlagPrompt.flagConcern')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};
