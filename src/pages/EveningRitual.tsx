import { useSay } from '@/i18n/plain';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { useSmartBack } from '@/hooks/useSmartBack';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { useSearchParams } from 'react-router-dom';
import { eveningClosureSteps } from '@/lib/eveningClosure';
import { markEveningDone } from '@/lib/eveningWindDown';
import { useEveningFocusAreas } from '@/hooks/useEveningFocusAreas';
import { BrandLoader } from '@/components/BrandLoader';
import NIGHT from '@/assets/moments/tearful.webp';
import { noticeWriting } from '@/lib/crisisWatch';

export default function EveningRitual() {
  const say = useSay();
  usePageMeta(PAGE_META.eveningRitual);
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const { user } = useAuth();
  const focuses = useEveningFocusAreas();
  const [params] = useSearchParams();
  const STEPS = eveningClosureSteps(focuses.data?.life_experiences, focuses.data?.custom_focus_areas, params.get('pause')).map(item => ({
    ...item,
    eyebrow: t(`eveningClosure.${item.id}.eyebrow`, say(item.eyebrow)),
    title: t(`eveningClosure.${item.id}.title`, say(item.title)),
    helper: t(`eveningClosure.${item.id}.helper`, say(item.helper)),
    placeholder: t(`eveningClosure.${item.id}.placeholder`, say(item.placeholder)),
    label: t(`eveningClosure.${item.id}.label`, say(item.label)),
  }));
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>(() => STEPS.map(() => ''));
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [savedToHistory, setSavedToHistory] = useState(false);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const guard = useUnsavedChangesGuard(!done && !saving && answers.some((a) => a.trim().length > 0));
  useEffect(() => () => { if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current); }, []);

  const update = (v: string) => {
    const next = [...answers];
    next[step] = v.slice(0, 5000);
    setAnswers(next);
  };

  const next = async () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    if (!user) return;
    // Store the person's own words, not the questions. Short labels keep the
    // entry readable in history without turning it into a transcript.
    const composed = STEPS.map((item, i) => (answers[i]?.trim() ? `${item.label}: ${answers[i].trim()}` : null))
      .filter(Boolean)
      .join('\n\n');
    if (!composed) {
      // Nothing written across all three steps — there's nothing to save.
      setDone(true);
      guard.allowNavigation();
      markEveningDone(user.id);
      redirectTimerRef.current = setTimeout(() => navigate('/dashboard', { replace: true }), 2200);
      return;
    }
    setSaving(true);
    const { error } = await (supabase as any).from('check_ins').insert({
      user_id: user.id,
      mode: 'evening_ritual',
      title: 'Closing the day',
      reflection_text: composed,
      free_text: composed,
      opening_answer: answers[0]?.trim() || null,
      one_sentence: answers[STEPS.length - 1]?.trim() || null,
      feeling_tags: ['evening_ritual'],
      mood_int: null,
      stress_int: null,
      sleep_quality_int: null,
      energy_level_int: null,
      additional_notes: {
        source: 'evening_ritual',
        prompts: STEPS.map((item, index) => ({
          question: item.title,
          answer: answers[index]?.trim() || '',
        })),
      },
    });
    setSaving(false);
    if (error) {
      toast({ title: t('eveningRitualPage.saveFailed'), variant: 'destructive' });
      return;
    }
    toast({ title: t('eveningRitualPage.saved') });
    noticeWriting(composed);
    setDone(true);
    guard.allowNavigation();
    markEveningDone(user.id);
    setSavedToHistory(true);
    redirectTimerRef.current = setTimeout(() => navigate('/dashboard', { replace: true }), 2200);
  };

  const goToDashboard = () => {
    if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    navigate('/dashboard', { replace: true });
  };

  const goToHistory = () => {
    if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    navigate('/history');
  };

  // Backing out of the first step is a cancel, not just a step-back — if this
  // ritual was opened from a check-in's recommended steps, goBack() returns
  // to that step list instead of dumping them on the dashboard and losing it.
  const back = () => (step > 0 ? setStep(step - 1) : goBack());

  if (done) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <div className="on-photo relative h-44 shrink-0 overflow-hidden sm:h-52">
          <img src={NIGHT} alt="" width={1200} height={600} className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 bg-gradient-to-t from-foreground/70 to-transparent" aria-hidden="true" />
        </div>
        <div className="mx-auto mt-8 w-full max-w-sm px-6 text-center">
          <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-5">
            <Check className="h-6 w-6" />
          </div>
          <h2 className="font-display font-light text-2xl text-foreground mb-3">
            {t('eveningRitualPage.doneTitle')}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-6">
            {t('eveningRitualPage.doneBody')}
          </p>
          <div className="space-y-2">
            {savedToHistory && (
              <Button variant="outline" className="w-full" onClick={goToHistory}>
                {t('eveningRitualPage.seeInHistory')}
              </Button>
            )}
            <Button variant="ghost" className="w-full" onClick={goToDashboard}>
              {t('eveningRitualPage.backToDashboard')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (focuses.isLoading) return <div className="flex min-h-screen items-center justify-center"><BrandLoader /></div>;
  const s = STEPS[step];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <UnsavedChangesDialog guard={guard} whatIsLost={t('eveningRitualPage.unsavedWhat', "your answers to tonight's questions")} />
      <div className="on-photo relative h-44 shrink-0 overflow-hidden sm:h-52">
        <img src={NIGHT} alt="" width={1200} height={600} className="absolute inset-0 h-full w-full object-cover" />
        <span className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/30 to-foreground/10" aria-hidden="true" />
        <Button variant="ghost" size="sm" onClick={back} className="absolute left-3 top-3 gap-1.5 rounded-full bg-card/90 text-foreground hover:bg-card">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('eveningRitualPage.back')}
        </Button>
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-md px-5 pb-4">
          <p className="text-[13px] font-medium text-background/90">
            {t('eveningRitualPage.stepProgress', { current: step + 1, total: STEPS.length, defaultValue: 'Step {{current}} of {{total}}' })} · {s.eyebrow}
          </p>
          <h1 className="mt-1 font-display text-2xl leading-tight text-background sm:text-3xl">{s.title}</h1>
        </div>
      </div>
      <main className="flex-1 px-5 py-6">
        <div className="mx-auto w-full max-w-md space-y-5">
          <p className="text-[15px] leading-relaxed text-muted-foreground">{s.helper}</p>

          <Textarea
            key={`ritual-step-${step}`}
            name={`evening-ritual-${step}`}
            autoComplete="off"
            autoCorrect="off"
            data-form-type="other"
            autoFocus
            aria-label={s.title}
            value={answers[step] ?? ''}
            onChange={(e) => update(e.target.value)}
            placeholder={s.placeholder}
            rows={5}
            className="text-base resize-none"
          />

          <div className="flex items-center justify-between pt-2">
            <Button variant="ghost"
              type="button"
              onClick={next}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              disabled={saving}
            >
              {t('eveningRitualPage.skip')}
            </Button>
            <Button onClick={next} disabled={saving} className="rounded-full px-6">
              {step === STEPS.length - 1 ? (saving ? t('eveningRitualPage.closing') : t('eveningRitualPage.closeTheDay')) : t('eveningRitualPage.next')}
              {step < STEPS.length - 1 && <ArrowRight className="h-4 w-4 ml-1.5" />}
            </Button>
          </div>

          <div className="flex gap-1.5 pt-4">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i <= step ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
