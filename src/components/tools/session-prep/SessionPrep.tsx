import { useSay } from '@/i18n/plain';
import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect, useCallback } from 'react';
import { ClipboardList, Save, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';
import { useEntryIdHighlight } from '@/hooks/useEntryIdHighlight';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';

interface PrepEntry {
  id: string;
  week_events: string;
  how_felt: string;
  bring_to_session: string;
  questions_for_therapist: string;
  saved_at: string;
}

export function SessionPrep() {
  const { t } = useTranslation('tools');
  const say = useSay();
  const { user } = useAuth();
  const { toast } = useToast();
  const [weekEvents, setWeekEvents] = useState('');
  const [howFelt, setHowFelt] = useState('');
  const [bringToSession, setBringToSession] = useState('');
  const [questionsForTherapist, setQuestionsForTherapist] = useState('');
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<PrepEntry[]>([]);
  const { entryId, register, tryHighlight } = useEntryIdHighlight();

  const loadDraft = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('user_tool_entries')
      .select('id, entry_data, created_at')
      .eq('user_id', user.id)
      .eq('tool_type', 'session_prep')
      .order('created_at', { ascending: false })
      .limit(3);

    if (data && data.length > 0) {
      const latest = data[0].entry_data as any;
      setWeekEvents(latest.week_events ?? '');
      setHowFelt(latest.how_felt ?? '');
      setBringToSession(latest.bring_to_session ?? '');
      setQuestionsForTherapist(latest.questions_for_therapist ?? '');
      setLastSaved(data[0].created_at);
      setHistory(
        data.map((d) => ({ id: d.id, ...(d.entry_data as object), saved_at: d.created_at ?? '' })) as PrepEntry[]
      );
    }
  }, [user]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
  useEffect(() => { loadDraft(); }, [loadDraft]);

  // Open the right section of history (or none, if it's the one already
  // shown at the top) once the saved-work deep link's entry id is known.
  useEffect(() => {
    if (entryId && history.some((h, i) => i > 0 && h.id === entryId)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- auto-expanding history for a deep-linked entry; showHistory is also user-toggleable (see the button below), so it can't be purely derived during render
      setShowHistory(true);
    }
    tryHighlight();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history]);

  const composedText = [
    weekEvents.trim() && say('This week: {{text}}', { text: weekEvents.trim() }),
    howFelt.trim() && say('Felt: {{text}}', { text: howFelt.trim() }),
    bringToSession.trim() && say('Wants to bring to session: {{text}}', { text: bringToSession.trim() }),
    questionsForTherapist.trim() && say('Questions for therapist: {{text}}', { text: questionsForTherapist.trim() }),
  ].filter(Boolean).join(' ');

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'session_prep',
        entryData: {
          week_events: weekEvents,
          how_felt: howFelt,
          bring_to_session: bringToSession,
          questions_for_therapist: questionsForTherapist,
        },
        completedAt: new Date().toISOString(),
      });
      if (error) throw error;
      if (composedText) {
        import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: composedText, source_type: 'tool_entry' }));
      }
      notifySaved(t('sessionPrep.toastSavedTitle'));
      loadDraft();
    } catch (e) {
      toast({ title: t('sessionPrep.toastSaveFailedTitle'), description: e instanceof Error ? e.message : undefined, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const hasContent = weekEvents || howFelt || bringToSession || questionsForTherapist;

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-base font-bold text-primary">{t('sessionPrep.digestHeading')}</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          {t('sessionPrep.digestSubheading')}
        </p>
        {lastSaved && (
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('sessionPrep.lastSaved', { time: formatDistanceToNow(new Date(lastSaved), { addSuffix: true }) })}
          </p>
        )}
      </div>

      <ToolHowToCard howTo={{
        summary: t('sessionPrep.howToSummary'),
        steps: t('sessionPrep.howToSteps', { returnObjects: true }) as string[],
      }} />

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">{t('sessionPrep.weekEventsLabel')}</Label>
          <Textarea
            placeholder={t('sessionPrep.weekHighlightsPlaceholder')}
            value={weekEvents}
            onChange={(e) => setWeekEvents(e.target.value)}
            rows={3}
            className="resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">{t('sessionPrep.howFeltLabel')}</Label>
          <Textarea
            placeholder={t('sessionPrep.emotionalTonePlaceholder')}
            value={howFelt}
            onChange={(e) => setHowFelt(e.target.value)}
            rows={2}
            className="resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">{t('sessionPrep.bringToSessionLabel')}</Label>
          <Textarea
            placeholder={t('sessionPrep.topicToExplorePlaceholder')}
            value={bringToSession}
            onChange={(e) => setBringToSession(e.target.value)}
            rows={2}
            className="resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">{t('sessionPrep.questionsForTherapistLabel')}</Label>
          <Textarea
            placeholder={t('sessionPrep.questionsPlaceholder')}
            value={questionsForTherapist}
            onChange={(e) => setQuestionsForTherapist(e.target.value)}
            rows={2}
            className="resize-none"
          />
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving || !hasContent} className="w-full">
        <Save className="h-4 w-4 mr-2" />
        {saving ? t('sessionPrep.savingBtn') : t('sessionPrep.saveNotesBtn')}
      </Button>

      {hasContent && (
        <div className="flex justify-center">
          <SaveAsMomentButton text={composedText} />
        </div>
      )}

      {history.length > 1 && (
        <div>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="text-xs text-primary font-medium flex items-center gap-1"
          >
            {showHistory ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            {showHistory ? t('sessionPrep.hidePreviousNotes', { count: history.length - 1 }) : t('sessionPrep.showPreviousNotes', { count: history.length - 1 })}
          </button>
          {showHistory && (
            <div className="mt-3 space-y-3">
              {history.slice(1).map((h, i) => (
                <div key={i} ref={register(h.id)} className="bg-muted/40 border border-border rounded-xl p-3 text-xs text-muted-foreground space-y-1">
                  <p className="font-medium text-foreground">
                    {formatDistanceToNow(new Date(h.saved_at), { addSuffix: true })}
                  </p>
                  {h.bring_to_session && <p>{h.bring_to_session}</p>}
                  {h.questions_for_therapist && <p>{h.questions_for_therapist}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!hasContent && !lastSaved && (
        <div className="text-center py-6 text-muted-foreground">
          <ClipboardList className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">{t('sessionPrep.nothingSavedYet')}</p>
          <p className="text-xs mt-0.5">{t('sessionPrep.fillInPrompt')}</p>
        </div>
      )}
    </div>
  );
}
