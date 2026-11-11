import { BrandLoader } from '@/components/BrandLoader';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Tag, ListTodo, Target, Save, CalendarIcon, RefreshCw, Flag } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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

interface SessionNotesEditorProps {
  therapistId: string;
  clientId: string;
  /** Used only to pre-fill the optional "flag a concern" confirmation offered after saving a Crisis Session note — never sent anywhere on its own. */
  clientName?: string;
  onSave?: () => void;
  /**
   * Called when the therapist accepts the post-save offer to also flag a
   * concern for a note tagged 'crisis' (Task 2's tie-in to Task 1). This
   * component never writes risk_flags itself — it only hands the draft
   * note up so the caller can open the shared FlagConcernDialog, which is
   * what actually performs the write, exactly as it does from
   * ClientDetailSheet/TherapistWorkspace's own "Flag a concern" button.
   */
  onRequestFlagConcern?: (draftNote: string) => void;
}

export const SessionNotesEditor = ({ therapistId, clientId, clientName, onSave, onRequestFlagConcern }: SessionNotesEditorProps) => {
  const { t } = useTranslation('therapist');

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
  const [noteMode, setNoteMode] = useState<'free' | 'soap'>('free');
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
            previousNotes: noteContent || undefined,
            format: noteMode === 'soap' ? 'soap' : 'free',
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to generate draft');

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
    const crisisDraft = [content, themes.length > 0 ? `Themes: ${themes.join(', ')}` : '']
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

  return (
    <Card className="rounded-3xl border-card-border/70 shadow-none">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="font-display text-[30px] font-normal leading-tight tracking-tight">
            {t('sessionNotes.newTitle')}
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDraftWithAI}
            disabled={drafting}
            className="gap-2 text-primary border-primary/30 hover:bg-primary/5 hover:border-primary/50"
          >
            {drafting ? (
              <BrandLoader className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <TheralinkMark className="h-3.5 w-3.5" />
            )}
            {drafting ? 'Drafting…' : noteContent ? 'Re-draft with AI' : 'Draft with AI'}
            {noteContent && !drafting && <RefreshCw className="h-3 w-3 opacity-50" />}
          </Button>
        </div>
        {!noteContent && (
          <p className="text-xs text-muted-foreground mt-1">
            AI will draft from this client's recent check ins and treatment goals
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Session Type + Date row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('sessionNotes.type')}</label>
            <Select value={sessionType} onValueChange={setSessionType}>
              <SelectTrigger aria-label={t('sessionNotes.type')}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SESSION_TYPES.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" />
              {t('sessionNotes.sessionDate')}
            </label>
            <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !sessionDate && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
                  {sessionDate ? format(sessionDate, 'PPP') : t('sessionNotes.pickDate')}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={sessionDate}
                  onSelect={(date) => {
                    if (date) {
                      setSessionDate(date);
                      setDatePickerOpen(false);
                    }
                  }}
                  disabled={(date) => date > new Date()}
                  autoFocus
                  className={cn('p-3 pointer-events-auto')}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Notes mode toggle */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">{t('sessionNotes.content')}</label>
            <div className="flex gap-5 border-b border-border text-[15px]" role="group" aria-label={t('sessionNotes.content')}>
              <button
                type="button"
                aria-pressed={noteMode === 'soap'}
                onClick={() => setNoteMode('soap')}
                className={`-mb-px border-b-2 px-1 pb-2 transition-colors ${noteMode === 'soap' ? 'border-forest text-forest' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
              >
                SOAP
              </button>
              <button
                type="button"
                aria-pressed={noteMode === 'free'}
                onClick={() => setNoteMode('free')}
                className={`-mb-px border-b-2 px-1 pb-2 transition-colors ${noteMode === 'free' ? 'border-forest text-forest' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
              >
                Free text
              </button>
            </div>
          </div>

          {noteMode === 'free' ? (
            <Textarea
              placeholder={t('sessionNotes.notesPlaceholder')}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              rows={6}
              className="resize-none"
            />
          ) : (
            <div className="space-y-3">
              {[
                { key: 'S', label: 'Subjective', hint: "What the client reported: their words, feelings and concerns.", value: soapS, setter: setSoapS },
                { key: 'O', label: 'Objective', hint: "Your clinical observations: affect, behaviour and appearance.", value: soapO, setter: setSoapO },
                { key: 'A', label: 'Assessment', hint: "Your clinical formulation and diagnostic impressions.", value: soapA, setter: setSoapA },
                { key: 'P', label: 'Plan', hint: "Next steps, interventions, homework assigned and referrals.", value: soapP, setter: setSoapP },
              ].map(({ key, label, hint, value, setter }) => (
                <div key={key} className="rounded-2xl border border-card-border/70 bg-card p-5">
                  <label htmlFor={`soap-${key}`} className="block font-display text-[22px] leading-tight text-foreground">{label}</label>
                  <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
                  <Textarea
                    id={`soap-${key}`}
                    placeholder={`${label}…`}
                    value={value}
                    onChange={(e) => setter(e.target.value)}
                    rows={3}
                    className="mt-3 resize-none border-0 bg-muted/40 text-[15px] focus-visible:ring-1"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Themes */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <Tag className="h-4 w-4" />
            {t('sessionNotes.keyThemes')}
          </label>
          <div className="flex flex-wrap gap-2">
            {QUICK_THEMES.map(theme => (
              <Badge
                key={theme}
                variant={themes.includes(theme) ? 'default' : 'outline'}
                className="cursor-pointer transition-colors"
                onClick={() => toggleTheme(theme)}
              >
                {theme}
              </Badge>
            ))}
            {themes.filter(theme => !QUICK_THEMES.includes(theme)).map(theme => (
              <Badge
                key={theme}
                variant="default"
                className="cursor-pointer transition-colors gap-1"
                onClick={() => toggleTheme(theme)}
              >
                {theme}
                <span className="opacity-70">&times;</span>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder={t('sessionNotes.customThemePlaceholder')}
              value={newTheme}
              onChange={(e) => setNewTheme(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomTheme())}
              className="text-sm"
            />
            <Button type="button" size="icon" variant="outline" onClick={addCustomTheme} aria-label={t('sessionNotes.addCustomThemeAria')}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Action Items */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <ListTodo className="h-4 w-4" />
            {t('sessionNotes.actionItems')}
          </label>
          <div className="flex gap-2">
            <Input
              placeholder={t('sessionNotes.actionItemPlaceholder')}
              value={newActionItem}
              onChange={(e) => setNewActionItem(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addActionItem()}
            />
            <Button type="button" size="icon" variant="outline" onClick={addActionItem} aria-label={t('sessionNotes.addActionItemAria')}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {actionItems.length > 0 && (
            <div className="space-y-1 mt-2">
              {actionItems.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 rounded bg-muted/50 text-sm"
                >
                  <span>{item}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeActionItem(index)}
                    className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                  >
                    ×
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Next Session Focus */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <Target className="h-4 w-4" />
            {t('sessionNotes.nextFocus')}
          </label>
          <Input
            placeholder={t('sessionNotes.nextFocusPlaceholder')}
            value={nextFocus}
            onChange={(e) => setNextFocus(e.target.value)}
          />
        </div>

        {/* Save Button */}
        <Button onClick={handleSave} disabled={saving || !hasAnyContent} className="w-full">
          <Save className="h-4 w-4 mr-2" />
          {saving ? t('sessionNotes.saving') : t('sessionNotes.save')}
        </Button>
      </CardContent>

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
    </Card>
  );
};
