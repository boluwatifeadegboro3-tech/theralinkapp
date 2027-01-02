import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, CalendarIcon, Flag } from 'lucide-react';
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
import { PartTabs } from './PartTabs';
import { splitSoap } from '@/lib/sessionNoteSections';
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
  /** Words to start the note from, such as an entry they shared. */
  startWith?: string;
  /** Says whether a note is typed but not saved, so leaving can ask first. */
  onDirtyChange?: (dirty: boolean) => void;
}

export const SessionNotesEditor = ({ therapistId, clientId, clientName, onSave, onRequestFlagConcern, onDirtyChange, canSendPractices = true, startWith = '' }: SessionNotesEditorProps) => {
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
  // Kind of session, date and themes: there when wanted, never in the way.
  const [moreDetail, setMoreDetail] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  // SOAP fields
  const [soapS, setSoapS] = useState(startWith && `${startWith}\n\n`);
  const [soapO, setSoapO] = useState('');
  const [soapA, setSoapA] = useState('');
  const [soapP, setSoapP] = useState('');
  const [themes, setThemes] = useState<string[]>([]);
  const [newTheme, setNewTheme] = useState('');
  // One agreed step a line; each comes back in the next brief.
  const [agreed, setAgreed] = useState('');
  const actionItems = agreed.split('\n').map((line) => line.trim()).filter(Boolean);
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

  // Only what is on screen is saved, so the words move with the choice.
  const changeMode = (mode: 'free' | 'soap') => {
    if (mode === noteMode) return;
    if (mode === 'free') {
      setNoteContent(soapO.trim() || soapA.trim() || soapP.trim() ? buildNoteContent() : soapS);
      setSoapS(''); setSoapO(''); setSoapA(''); setSoapP('');
    } else {
      const soap = splitSoap(noteContent);
      setSoapS(soap.S); setSoapO(soap.O); setSoapA(soap.A); setSoapP(soap.P);
      setNoteContent('');
    }
    setNoteMode(mode);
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
            previousNotes: buildNoteContent() || undefined,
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
        setNoteMode('free');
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
      setAgreed('');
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

  const SOAP_FIELDS = [
    { key: 'S', label: t('sessionNotes.soap.s', 'What they said'), hint: t('sessionNotes.soap.sHint', 'Their words, how the week felt…'), value: soapS, setter: setSoapS },
    { key: 'O', label: t('sessionNotes.soap.o', 'What you noticed'), hint: t('sessionNotes.soap.oHint', 'Presentation, affect, engagement…'), value: soapO, setter: setSoapO },
    { key: 'A', label: t('sessionNotes.soap.a', 'Your assessment'), hint: t('sessionNotes.soap.aHint', 'Progress, risk, formulation…'), value: soapA, setter: setSoapA },
    { key: 'P', label: t('sessionNotes.soap.p', 'Plan'), hint: t('sessionNotes.soap.pHint', 'Next steps, interventions…'), value: soapP, setter: setSoapP },
  ];
  const hasDraft = noteMode === 'free' ? !!noteContent : !!(soapS || soapO || soapA || soapP);
  const label = 'block text-[15px] font-semibold text-foreground';
  const box = 'mt-2 resize-y rounded-[16px] bg-background text-[16px] leading-relaxed';

  return (
    <section aria-labelledby="todays-note-title" className="space-y-3">
      {savedNoteForSuggestions && (
        <PracticeSuggestions
          therapistId={therapistId}
          clientId={clientId}
          clientName={clientName}
          note={savedNoteForSuggestions}
          onDone={() => setSavedNoteForSuggestions(null)}
        />
      )}
      <div className="rounded-[22px] border border-card-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="todays-note-title" className="font-display text-[26px] leading-tight text-foreground">{say('Write a note')}</h2>
            <p className="mt-1 text-[15px] text-muted-foreground">{format(sessionDate, 'EEEE d MMMM')}. {say('Only you can see this.')}</p>
          </div>
          <button
            type="button"
            onClick={handleDraftWithAI}
            disabled={drafting}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-border bg-card px-4 text-[14.5px] font-semibold text-forest hover:bg-muted/60 disabled:opacity-60 dark:text-foreground"
          >
            {drafting ? <BrandLoader className="h-4 w-4" /> : <TheralinkMark className="h-4 w-4" />}
            {drafting ? t('sessionNotes.drafting', 'Drafting…') : hasDraft ? t('sessionNotes.redraft', 'Re-draft with AI') : t('sessionNotes.draftWithAi', 'Draft with AI')}
          </button>
        </div>

        <div className="mt-5">
          <PartTabs label={t('sessionNotes.content')} value={noteMode} onChange={changeMode}
            tabs={[{ id: 'soap', label: 'SOAP' }, { id: 'free', label: t('sessionNotes.freeText', 'Free text') }]} />
        </div>

        {noteMode === 'free' ? (
          <div className="mt-5">
            <label htmlFor="note-talked" className={label}>{say('What you talked about')}</label>
            <Textarea
              id="note-talked"
              placeholder={say('Their words, and what you noticed')}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              rows={6}
              className={box}
            />
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {SOAP_FIELDS.map(({ key, label: words, hint, value, setter }) => (
              <div key={key}>
                <label htmlFor={`soap-${key}`} className={label}>{words}</label>
                <Textarea id={`soap-${key}`} placeholder={hint} value={value} onChange={(e) => setter(e.target.value)} rows={3} className={box} />
              </div>
            ))}
          </div>
        )}
        <div className="mt-5">
          <label htmlFor="note-agreed" className={label}>{say('What you agreed')}</label>
          <Textarea id="note-agreed" placeholder={say('One step per line. It comes back in the next brief.')} value={agreed} onChange={(e) => setAgreed(e.target.value)} rows={3} className={box} />
        </div>
        <div className="mt-5">
          <label htmlFor="note-next" className={label}>{t('sessionNotes.focusNextTime', 'Focus next time')}</label>
          <Input id="note-next" placeholder={say('What to pick up when you meet again')} value={nextFocus} onChange={(e) => setNextFocus(e.target.value)} className="mt-2 h-[52px] rounded-[16px] bg-background text-[16px]" />
        </div>

        <div id="note-more" hidden={!moreDetail} className="mt-6 space-y-5 border-t border-border pt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span id="note-type-label" className={label}>{t('sessionNotes.typeShort', 'Type')}</span>
              <Select value={sessionType} onValueChange={setSessionType}>
                <SelectTrigger aria-labelledby="note-type-label" className="mt-2 h-[52px] rounded-[16px] text-[16px]">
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
              <span className={label}>{t('sessionNotes.dateShort', 'Date')}</span>
              <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="mt-2 h-[52px] w-full justify-start rounded-[16px] text-left text-[16px] font-normal" aria-label={t('sessionNotes.sessionDate')}>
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
          <div role="group" aria-labelledby="note-themes-label">
            <p id="note-themes-label" className={label}>{t('sessionNotes.themesShort', 'Themes')}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[...QUICK_THEMES, ...themes.filter(theme => !QUICK_THEMES.includes(theme))].map(theme => (
                <button
                  key={theme}
                  type="button"
                  aria-pressed={themes.includes(theme)}
                  onClick={() => toggleTheme(theme)}
                  className={`min-h-10 rounded-full px-4 text-[14.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${themes.includes(theme) ? 'bg-forest text-forest-foreground' : 'bg-muted text-foreground hover:bg-muted/70'}`}
                >
                  {theme}
                </button>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <Input
                aria-label={t('sessionNotes.customThemePlaceholder')}
                placeholder={t('sessionNotes.customThemePlaceholder')}
                value={newTheme}
                onChange={(e) => setNewTheme(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomTheme())}
                className="h-12 rounded-[16px] text-[16px]"
              />
              <Button type="button" size="icon" variant="outline" className="h-12 w-12 shrink-0 rounded-full" onClick={addCustomTheme} aria-label={t('sessionNotes.addCustomThemeAria')}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={handleSave} disabled={saving || !hasAnyContent} className="h-[52px] rounded-full px-7 text-[16px] font-semibold">
            {saving ? t('sessionNotes.saving') : t('sessionNotes.saveNote', 'Save note')}
          </Button>
          <Button type="button" variant="outline" aria-expanded={moreDetail} aria-controls="note-more" onClick={() => setMoreDetail(!moreDetail)} className="h-[52px] rounded-full px-6 text-[16px]">
            {say('Add more detail')}
          </Button>
        </div>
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
