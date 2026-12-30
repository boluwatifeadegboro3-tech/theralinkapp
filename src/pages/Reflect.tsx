import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { useSay } from '@/i18n/plain';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { fireMilestone } from '@/lib/milestones';
import { toast } from '@/hooks/use-toast';
import { ReflectPromptSuggestions } from '@/components/reflect/ReflectPromptSuggestions';
import { useSmartBack } from '@/hooks/useSmartBack';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';

export default function Reflect() {
  usePageMeta(PAGE_META.reflect);
  const { t, i18n } = useTranslation('dashboard');
  const say = useSay();
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const { user } = useAuth();
  const [q1, setQ1] = useState(() => t('reflectPage.defaultQ1'));
  const [a1, setA1] = useState('');
  const [q2, setQ2] = useState('');
  const [a2, setA2] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [loadingQ2, setLoadingQ2] = useState(false);
  const [saving, setSaving] = useState(false);
  const fetchedRef = useRef(false);
  const guard = useUnsavedChangesGuard(!saving && (a1.trim().length > 0 || a2.trim().length > 0));
  // Back from the second question returns to the first, keeping both answers.
  const back = () => (step === 2 ? setStep(1) : goBack());

  // The first question shows straight away (never a blank page while the
  // personal question loads); a personal one replaces it only if it arrives
  // quickly and nothing has been written yet.
  const a1Ref = useRef('');
  useEffect(() => { a1Ref.current = a1; }, [a1]);
  useEffect(() => {
    if (fetchedRef.current || !user) return;
    fetchedRef.current = true;
    const started = Date.now();
    supabase.functions
      .invoke('generate-reflection-prompts', { body: { stage: 'question', language: i18n.language } })
      .then(({ data, error }) => {
        if (error || !data?.question) return;
        if (Date.now() - started > 4000 || a1Ref.current.trim()) return;
        setQ1(data.question);
      })
      .catch(() => { /* the default question stays */ });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one fetch per visit
  }, [user, t, i18n.language]);

  const handleDoneQ1 = async () => {
    if (!a1.trim()) return;
    // Returning from the second question keeps its prompt and answer.
    if (q2) { setStep(2); return; }
    setLoadingQ2(true);
    try {
      const { data, error } = await Promise.race([
        supabase.functions.invoke('generate-reflection-prompts', {
          body: { stage: 'followup', q1, a1, language: i18n.language },
        }),
        new Promise<{ data: null; error: Error }>((resolve) => setTimeout(() => resolve({ data: null, error: new Error('timeout') }), 8000)),
      ]);
      if (error) throw error;
      setQ2(data?.question || t('reflectPage.defaultQ2'));
    } catch {
      setQ2(t('reflectPage.defaultQ2'));
    } finally {
      setLoadingQ2(false);
      setStep(2);
    }
  };

  const handleDoneQ2 = async () => {
    if (!a2.trim() || !user || saving) return;
    setSaving(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-reflection-prompts', {
        body: { stage: 'title', q1, a1, q2, a2, language: i18n.language },
      });
      const title = (error ? null : data?.title) || t('reflectPage.defaultTitle');

      const { error: insertErr } = await (supabase as any)
        .from('reflections')
        .insert({ user_id: user.id, title, q1, a1, q2, a2 });
      if (insertErr) throw insertErr;

      void fireMilestone('first_reflection');
      try { window.dispatchEvent(new CustomEvent('theralink:reflection-saved')); } catch {}
      void import('@/lib/memory')
        .then(({ rememberFromText }) => rememberFromText({ text: `${q1}\n${a1}\n\n${q2}\n${a2}`, source_type: 'reflection' }))
        .catch(() => {/* non-critical: never surfaces to the person reflecting */});
      toast({ title: t('reflectPage.savedTitle'), description: t('reflectPage.savedDescription') });
      navigate('/history', { replace: true });
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: t('reflectPage.couldNotSaveTitle'),
        description: e?.message ?? t('reflectPage.couldNotSaveDescription'),
      });
      setSaving(false);
    }
  };

  const first = step === 1;
  const question = first ? q1 : q2;
  const answer = first ? a1 : a2;
  const waiting = first ? loadingQ2 : saving;

  return (
    <div className="route-frame min-h-dvh bg-background">
      <UnsavedChangesDialog guard={guard} whatIsLost={t('reflectPage.unsavedWhat', 'this reflection')} />
      <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={back}
            aria-label={t('reflectPage.backAriaLabel')}
            className="-ms-3 flex h-11 w-11 items-center justify-center rounded-full text-foreground hover:bg-muted"
          >
            <ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
          </button>
          <p className="text-[15px] text-muted-foreground">{say('{{step}} of {{number}}', { step, number: 2 })}</p>
        </div>

        {/* A new key per question, so the second one takes focus and is read out. */}
        <main key={step} className="flex flex-1 flex-col pt-6">
          <h1 id="reflect-question" className="font-display text-[30px] leading-tight text-foreground">{question}</h1>
          <textarea
            value={answer}
            onChange={(e) => (first ? setA1 : setA2)(e.target.value)}
            aria-labelledby="reflect-question"
            autoFocus
            rows={8}
            placeholder={t(first ? 'reflectPage.placeholder1' : 'reflectPage.placeholder2')}
            className="mt-5 w-full resize-none rounded-3xl border border-border bg-card px-4 py-4 text-[17px] leading-relaxed text-foreground !outline-none placeholder:text-muted-foreground focus:border-forest focus:ring-1 focus:ring-forest"
          />
          {first && !a1 && <ReflectPromptSuggestions onPick={setA1} />}
          <div className="mt-auto pt-6">
            <Button
              type="button"
              onClick={first ? handleDoneQ1 : handleDoneQ2}
              disabled={waiting || !answer.trim()}
              className="h-14 w-full rounded-full text-base font-semibold"
            >
              {waiting && <BrandLoader className="me-2 h-4 w-4 animate-spin" />}
              {first ? say('Next question') : t('reflectPage.saveReflection')}
            </Button>
          </div>
        </main>
      </div>
    </div>
  );
}
