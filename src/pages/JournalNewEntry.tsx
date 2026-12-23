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
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { rememberFromText } from '@/lib/memory';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';
import { MemoryJournalPrompts } from '@/components/journal/MemoryJournalPrompts';
import { TheraWritingSuggestion } from '@/components/journal/TheraWritingSuggestion';
import { noticeWriting } from '@/lib/crisisWatch';
import { dateLanguage } from '@/lib/dateFormat';

// No character limit on journal body — write as much as you want.
const CREAM = 'hsl(var(--cream))';
const BORDER = '#e8e3d8';
const INK = 'hsl(var(--ink))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';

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
    ta.style.height = `${Math.max(ta.scrollHeight, 320)}px`;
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
      <div className="min-h-screen flex items-center justify-center" style={{ background: CREAM }}>
        <div className="animate-pulse" style={{ color: MUTED }}>{t('journalNewEntryPage.openingJournal')}</div>
      </div>
    );
  }

  return (
    <div
      style={{
        background: CREAM,
        minHeight: '100vh',
        paddingBottom: 120,
        fontFamily: 'var(--font-sans)',
        color: INK,
      }}
    >

      {/* Header */}
      <header
        style={{
          padding: '16px 20px 14px',
          borderBottom: `1px solid ${BORDER}`,
          background: CREAM,
          position: 'sticky',
          top: 0,
          zIndex: 20,
          boxShadow: '0 4px 12px -8px rgba(0,0,0,0.08)',
        }}
      >
        <div
          className="mx-auto max-w-2xl md:mx-0 md:max-w-none md:px-2"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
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
              style={{
                color: '#6b6558',
                display: 'inline-flex',
                padding: 2,
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={18} />
            </button>
            <span style={{ fontSize: 17, fontWeight: 500, letterSpacing: '-0.01em' }}>{t('journalNewEntryPage.newJournalEntry')}</span>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !body.trim()}
            style={{
              background: body.trim() ? FOREST : '#d8d2c4',
              color: 'hsl(var(--cream))',
              borderRadius: 999,
              padding: '8px 16px',
              fontSize: 13,
              fontWeight: 500,
              border: 'none',
              cursor: body.trim() ? 'pointer' : 'not-allowed',
              fontFamily: 'inherit',
            }}
          >
            {saving ? t('journalNewEntryPage.saving') : t('journalNewEntryPage.save')}
          </button>
        </div>
      </header>
      <div className="w-full flex justify-center pt-2">
        <button
          type="button"
          onClick={() => navigate('/reflect')}
          className="text-xs font-medium text-primary hover:underline underline-offset-2"
        >
          {t('journalNewEntryPage.preferGuidedReflection')}
        </button>
      </div>
      <div className="w-full flex justify-center py-2">
        <CrisisSupportLink />
      </div>

      <main className="max-w-2xl mx-auto md:mx-0" style={{ padding: '24px 20px 0' }}>
        <h1 className="sr-only">{t('journalNewEntry.pageTitle', 'New journal entry')}</h1>
        <p style={{ fontSize: 11, color: MUTED, letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>
          {today}
        </p>

        {/* Title. auto-growing, wraps full text */}
        <textarea
          ref={titleRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t('journalNewEntryPage.titlePlaceholder')}
          rows={1}
          style={{
            display: 'block',
            width: '100%',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            resize: 'none',
            overflow: 'hidden',
            fontFamily: "var(--font-display)",
            fontWeight: 600,
            fontSize: 32,
            color: INK,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            marginTop: 8,
            padding: 0,
            wordBreak: 'break-word',
          }}
        />

        {(draft.restored || titleDraft.restored) && (
          <div
            style={{
              marginTop: 8,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 12,
              color: MUTED,
              background: 'hsl(var(--card))',
              border: `1px solid ${BORDER}`,
              borderRadius: 10,
              padding: '8px 12px',
            }}
          >
            <span>{t('journalNewEntryPage.pickedUpWhereYouLeftOff')}</span>
            <button
              type="button"
              onClick={() => { draft.discard(); titleDraft.discard(); }}
              style={{ background: 'transparent', border: 'none', color: '#6b6558', cursor: 'pointer', textDecoration: 'underline' }}
            >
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
          style={{
            display: 'block',
            width: '100%',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            resize: 'none',
            fontFamily: 'var(--font-sans)',
            fontSize: 16,
            lineHeight: 1.65,
            color: INK,
            marginTop: 18,
            minHeight: 320,
            padding: 0,
          }}
        />

        <PrivacyNote className="mt-4" />

        <TheraWritingSuggestion
          text={body}
          onPick={(p) => {
            setBody((prev) => `${prev.replace(/\s*$/, '')}\n\n${p}\n\n`);
            setTimeout(() => textRef.current?.focus(), 50);
          }}
        />

        <MemoryJournalPrompts
          onPick={(p) => {
            setBody((prev) => (prev.trim() ? `${prev.replace(/\s*$/, '')}\n\n${p}\n\n` : `${p}\n\n`));
            setTimeout(() => textRef.current?.focus(), 50);
          }}
        />


      </main>
    </div>
  );
}
