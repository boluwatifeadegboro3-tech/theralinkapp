import { finishNeedStep } from '@/lib/needsChoice';
import { CrisisSupportLink } from '@/components/shared/CrisisSupportLink';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useDraftAutosave } from '@/hooks/useDraftAutosave';
import { useSmartBack } from '@/hooks/useSmartBack';
import { PAGE_META } from '@/config/pageMeta';
import { Button } from '@/components/ui/button';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { rememberFromText } from '@/lib/memory';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';
import { MemoryJournalPrompts } from '@/components/journal/MemoryJournalPrompts';
import { TheraWritingSuggestion } from '@/components/journal/TheraWritingSuggestion';
import { noticeWriting } from '@/lib/crisisWatch';
import { dateLanguage } from '@/lib/dateFormat';

// No character limit on journal body — write as much as you want.

export default function JournalNewEntry() {
  usePageMeta(PAGE_META.journal);
  const { t } = useTranslation('dashboard');
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/history');
  const { toast } = useToast();
  const textRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);

  const draft = useDraftAutosave('journal_plain', body, setBody);
  const titleDraft = useDraftAutosave('journal_title', title, setTitle);

  const [searchParams] = useSearchParams();
  useEffect(() => {
    const promptParam = searchParams.get('prompt');
    const titleParam = searchParams.get('title');
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing title/body from the ?title=/?prompt= URL params; external-source sync, not derivable during render
    if (titleParam && !title.trim()) setTitle(titleParam);
    if (promptParam && !body.trim()) {
      setBody(`${promptParam}\n\n`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    setTimeout(() => textRef.current?.focus(), 200);
  }, []);

  // Auto-grow textarea
  useEffect(() => {
    const ta = textRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.max(ta.scrollHeight, body ? 320 : 190)}px`;
  }, [body]);

  // Auto-grow title textarea
  useEffect(() => {
    const ta = titleRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${ta.scrollHeight}px`;
  }, [title]);

  const today = new Date().toLocaleDateString(dateLanguage(), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const handleSave = async () => {
    if (!user) return;
    const trimmed = body.trim();
    if (!trimmed) {
      toast({ title: t('journalNewEntryPage.nothingToSave'), description: t('journalNewEntryPage.writeSomethingFirst'), variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const finalTitle =
        title.trim() ||
        trimmed.split('\n').find((l) => l.trim())?.trim() ||
        t('journalNewEntryPage.untitledEntry');

      // Detect first-ever journal entry for a subtle delight toast.
      const { count: priorCount } = await supabase
        .from('check_ins')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('entry_type', 'journal');

      const { error } = await supabase.from('check_ins').insert({
        user_id: user.id,
        mood_int: null,
        stress_int: null,
        reflection_text: trimmed,
        feeling_tags: [],
        entry_type: 'journal',
        mode: 'dump',
        title: finalTitle,
      } as any);

      if (error) throw error;
      draft.clear();
      titleDraft.clear();
      noticeWriting([finalTitle, trimmed]);
      try { window.dispatchEvent(new CustomEvent('theralink:journal-saved')); } catch {}
      rememberFromText({ text: `${finalTitle}\n\n${trimmed}`, source_type: 'journal' });
      triggerIntelligenceUpdate();
      toast({ title: priorCount && priorCount > 0 ? t('journalNewEntryPage.putDownWellDone') : t('journalNewEntryPage.niceStart') });
      finishNeedStep(user.id);
      const returnTo = searchParams.get('returnTo');
      navigate(returnTo || '/history', { replace: true });
    } catch (err: any) {
      toast({ title: t('journalNewEntryPage.couldNotSave'), description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">{t('journalNewEntryPage.openingJournal')}</div>
      </div>
    );
  }

  const field = 'block w-full resize-none border-0 bg-transparent p-0 text-foreground !outline-none focus-visible:!shadow-none focus-visible:!ring-0 placeholder:text-muted-foreground';
  return (
    <div className="min-h-screen bg-background pb-24 text-foreground">
      <header className="sticky top-0 z-20 bg-background px-5 py-3">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <button
            type="button"
            onClick={() => {
              // Cancelling out must return to whatever sent us here (a moment's
              // "how are you now" screen) just like saving does — not fall
              // through to plain browser-history back, which can land on a
              // freshly remounted page with none of that state.
              const returnTo = searchParams.get('returnTo');
              if (returnTo) navigate(returnTo, { replace: true });
              else goBack();
            }}
            aria-label={t('journalNewEntryPage.backAriaLabel')}
            className="-ms-2.5 inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
          </button>
          <Button onClick={handleSave} disabled={saving || !body.trim()} className="h-11 rounded-full px-6 text-[15px]">
            {saving ? t('journalNewEntryPage.saving') : t('journalNewEntryPage.save')}
          </Button>
        </div>
      </header>

      <main>
        <div className="px-5 pt-3">
        <div className="mx-auto max-w-2xl">
          <h1 className="sr-only">{t('journalNewEntry.pageTitle', 'New journal entry')}</h1>
          <p className="text-[15px] text-muted-foreground">{today}</p>

          {/* Title. auto-growing, wraps full text */}
          <textarea
            ref={titleRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('journalNewEntryPage.titlePlaceholder')}
            aria-label={t('journalNewEntryPage.titlePlaceholder')}
            rows={1}
            className={`${field} mt-2 overflow-hidden break-words font-display !text-[27px] leading-tight tracking-tight`}
          />

          {(draft.restored || titleDraft.restored) && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-card-border bg-card px-4 text-[14px] text-muted-foreground">
              <span>{t('journalNewEntryPage.pickedUpWhereYouLeftOff')}</span>
              <button type="button" onClick={() => { draft.discard(); titleDraft.discard(); }} className="min-h-11 shrink-0 font-semibold text-foreground underline underline-offset-4">
                {t('journalNewEntryPage.discard')}
              </button>
            </div>
          )}

          {/* Body */}
          <textarea
            ref={textRef}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={t('journalNewEntryPage.bodyPlaceholder')}
            aria-label={t('journalNewEntryPage.bodyPlaceholder')}
            className={`${field} mt-4 !text-[18px] leading-relaxed`}
          />

          <TheraWritingSuggestion
            text={body}
            onPick={(p) => {
              setBody((prev) => `${prev.replace(/\s*$/, '')}\n\n${p}\n\n`);
              setTimeout(() => textRef.current?.focus(), 50);
            }}
          />

          {/* Only for an empty page: once someone is writing, nothing else asks for their attention. */}
          {!body.trim() && (
            <MemoryJournalPrompts
              onPick={(p) => {
                setBody(`${p}\n\n`);
                setTimeout(() => textRef.current?.focus(), 50);
              }}
              onGuided={() => navigate('/reflect')}
            />
          )}

          <PrivacyNote className="mt-7 justify-center text-center text-[14px] [&_svg]:hidden" />
          <div className="mt-1 text-center">
            <CrisisSupportLink className="min-h-11 text-[15px] font-semibold text-destructive hover:text-destructive" />
          </div>
        </div>
        </div>
      </main>
    </div>
  );
}
