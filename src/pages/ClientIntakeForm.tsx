import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from '@/hooks/use-toast';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import intakePhoto from '@/assets/topic-grounding.webp';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { useAuth } from '@/lib/auth';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

interface IntakeFormRow {
  presenting_concerns: string | null;
  relevant_history: string | null;
  current_medications: string | null;
  safety_considerations: string | null;
  goals_for_therapy: string | null;
  consent_to_treat: boolean;
  client_age?: number | null;
}

type TextField = 'presenting_concerns' | 'relevant_history' | 'current_medications' | 'safety_considerations' | 'goals_for_therapy';
type Step = { key: 'client_age' | TextField; i18n: string; optional: boolean; rows?: number; short: string };
const STEPS: Step[] = [
  { key: 'client_age', i18n: 'age', optional: true, short: 'Age' },
  { key: 'presenting_concerns', i18n: 'presentingConcerns', optional: false, short: 'What’s bringing you' },
  { key: 'relevant_history', i18n: 'relevantHistory', optional: false, short: 'Background' },
  { key: 'current_medications', i18n: 'medications', optional: true, short: 'Medications' },
  { key: 'safety_considerations', i18n: 'safety', optional: true, short: 'Safety' },
  { key: 'goals_for_therapy', i18n: 'goals', optional: false, short: 'Goals' },
];
const REVIEW = STEPS.length;

const BLANK: IntakeFormRow = {
  presenting_concerns: '',
  relevant_history: '',
  current_medications: '',
  safety_considerations: '',
  goals_for_therapy: '',
  consent_to_treat: false,
};

/**
 * One structured intake form per therapist connection — the client fills
 * this in once so the therapist has real presenting-problem/history context
 * beyond free-text profile fields, instead of starting from nothing.
 */
export default function ClientIntakeForm() {
  const { t } = useTranslation('dashboard');
  const { connectionId } = useParams<{ connectionId: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  usePageMeta({ title: `${t('intakeForm.title')} | Theralink`, description: t('intakeForm.description') });

  const [therapistName, setTherapistName] = useState('');
  const [form, setForm] = useState<IntakeFormRow>(BLANK);
  const [loading, setLoading] = useState(true);
  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [step, setStep] = useState(0);
  // What was last loaded or saved; leaving with different answers asks first.
  const [baseline, setBaseline] = useState(() => JSON.stringify(BLANK));
  const guard = useUnsavedChangesGuard(!loading && !saving && JSON.stringify(form) !== baseline);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user || !connectionId) return;
    (async () => {
      setLoading(true);
      const { data: tc, error: linkError } = await (supabase as any)
        .from('therapist_clients')
        .select('id, therapist_user_id')
        .eq('id', connectionId)
        .eq('client_user_id', user.id)
        .maybeSingle();
      if (linkError) {
        setLoadFailed(true);
        setLoading(false);
        return;
      }
      if (!tc) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const { data: display } = await (supabase.rpc as any)('get_connected_therapist_display', {
        p_therapist_user_id: tc.therapist_user_id,
      }).maybeSingle();
      setTherapistName(display?.display_name || t('intakeForm.yourTherapist'));

      const { data: existing, error: existingError } = await (supabase as any)
        .from('client_intake_forms')
        .select('presenting_concerns, relevant_history, current_medications, safety_considerations, goals_for_therapy, consent_to_treat, client_age')
        .eq('therapist_client_id', connectionId)
        .eq('client_user_id', user.id)
        .maybeSingle();
      // An empty form here could be sent over the answers already given.
      if (existingError) {
        setLoadFailed(true);
        setLoading(false);
        return;
      }
      if (existing) {
        setForm(existing as IntakeFormRow);
        setBaseline(JSON.stringify(existing));
        // Already sent: open on the summary so a single answer can be changed.
        if ((existing as IntakeFormRow).presenting_concerns) setStep(REVIEW);
      }
      setLoading(false);
    })();
  }, [user, connectionId, t, attempt, setLoadFailed]);

  const update = (field: keyof IntakeFormRow, value: string | boolean | number | null) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!user || !connectionId) return;
    if (!form.consent_to_treat) {
      toast({ title: t('intakeForm.consentRequired'), variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const { data: tc } = await (supabase as any)
        .from('therapist_clients')
        .select('therapist_user_id')
        .eq('id', connectionId)
        .eq('client_user_id', user.id)
        .maybeSingle();
      if (!tc) throw new Error('not found');

      const payload = {
        presenting_concerns: form.presenting_concerns,
        relevant_history: form.relevant_history,
        current_medications: form.current_medications,
        safety_considerations: form.safety_considerations,
        goals_for_therapy: form.goals_for_therapy,
        consent_to_treat: form.consent_to_treat,
        client_age: form.client_age ?? null,
        updated_at: new Date().toISOString(),
      };
      // The unique index on therapist_client_id is partial, so PostgREST's
      // upsert can't target it — update the existing row or insert a new one.
      const { data: existingRow, error: existingRowError } = await supabase
        .from('client_intake_forms')
        .select('id')
        .eq('therapist_client_id', connectionId)
        .eq('client_user_id', user.id)
        .maybeSingle();
      if (existingRowError) throw existingRowError;
      const { error } = existingRow
        ? await supabase.from('client_intake_forms').update(payload).eq('id', existingRow.id)
        : await supabase.from('client_intake_forms').insert({
            ...payload,
            therapist_client_id: connectionId,
            client_user_id: user.id,
            therapist_user_id: tc.therapist_user_id,
          });
      if (error) throw error;
      toast({ title: t('intakeForm.submittedTitle'), description: t('intakeForm.submittedDesc') });
      navigate('/my-therapist', { replace: true });
    } catch (error) {
      console.error('Intake form submit failed', error);
      toast({ title: t('intakeForm.saveError'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <BrandLoader className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (loadFailed) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-3 px-4">
        <LoadFailed onRetry={retry} className="w-full max-w-md" />
        <Button variant="outline" onClick={() => navigate('/my-therapist')}>{t('intakeForm.back')}</Button>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-3 text-center px-4">
        <p className="text-sm text-muted-foreground">{t('intakeForm.notFound')}</p>
        <Button variant="outline" onClick={() => navigate('/my-therapist')}>{t('intakeForm.back')}</Button>
      </div>
    );
  }

  const current = step < REVIEW ? STEPS[step] : null;
  const answered = (k: Step['key']) => k === 'client_age' ? form.client_age != null : !!String(form[k] ?? '').trim();
  const canNext = !current || current.optional || answered(current.key);
  const shortLabel = (st: Step) => t(`intakeForm.${st.i18n}.short`, st.short);
  const goTo = (n: number) => { setStep(n); window.scrollTo({ top: 0 }); };

  return (
    <div className="min-h-dvh bg-background">
      <UnsavedChangesDialog guard={guard} whatIsLost={t('intakeForm.unsavedWhat', 'the answers you changed on this form')} />
      <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-3 pb-6 pt-3">
        <PhotoHeader
          image={intakePhoto}
          back={{ label: t('intakeForm.close', 'Close'), fallback: '/my-therapist' }}
          kicker={t('intakeForm.kicker', 'For {{name}} · About 5 minutes', { name: therapistName })}
          title={t('intakeForm.heading', 'Your intake form')}
        />

        <div className="px-2">
          <div className="mt-5 flex gap-1.5" aria-hidden="true">
            {Array.from({ length: REVIEW + 1 }, (_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-forest' : 'bg-border'}`} />
            ))}
          </div>
          <p className="mt-2 text-[12.5px] text-muted-foreground" aria-live="polite">
            {current
              ? `${t('intakeForm.questionOf', 'Question {{n}} of {{total}}', { n: step + 1, total: REVIEW })}${current.optional ? ` · ${t('intakeForm.optional', 'optional')}` : ''}`
              : t('intakeForm.lastStep', 'Last step')}
          </p>

          {current ? (
            <section className="mt-4">
              <h2 id="intake-q" className="font-display text-[26px] leading-tight text-foreground">
                <label htmlFor="intake-answer">{t(`intakeForm.${current.i18n}.question`, t(`intakeForm.${current.i18n}.label`, { name: therapistName }), { name: therapistName })}</label>
              </h2>
              <p className="mt-2 text-[14.5px] text-muted-foreground">{t(`intakeForm.${current.i18n}.shortHint`, t(`intakeForm.${current.i18n}.hint`, ''), { name: therapistName })}</p>
              {current.key === 'client_age' ? (
                <Input
                  id="intake-answer"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={120}
                  className="mt-5 h-14 w-32 rounded-2xl bg-card text-lg"
                  value={form.client_age ?? ''}
                  onChange={(e) => {
                    const v = e.target.value.replace(/[^0-9]/g, '').slice(0, 3);
                    update('client_age', v ? Math.min(120, Number(v)) : null);
                  }}
                />
              ) : (
                <Textarea
                  id="intake-answer"
                  rows={7}
                  className="mt-5 rounded-[20px] bg-card p-4 text-[15px]"
                  value={(form[current.key] as string | null) ?? ''}
                  onChange={(e) => update(current.key, e.target.value)}
                  placeholder={t(`intakeForm.${current.i18n}.placeholder`)}
                />
              )}
              {current.optional && !answered(current.key) && (
                <button type="button" onClick={() => goTo(step + 1)} className={`mt-3 block text-sm font-semibold text-muted-foreground hover:text-foreground ${current.key === 'client_age' ? 'px-1 text-left' : 'w-full text-center'}`}>
                  {t('intakeForm.skip', 'Skip')}
                </button>
              )}
            </section>
          ) : (
            <section className="mt-4" aria-labelledby="intake-review">
              <h2 id="intake-review" className="font-display text-[26px] leading-tight text-foreground">{t('intakeForm.reviewTitle', 'Check and send')}</h2>
              <ul className="mt-4 divide-y divide-border overflow-hidden rounded-[20px] border border-border/70 bg-card">
                {STEPS.map((st, i) => (
                  <li key={st.key}>
                    <button type="button" onClick={() => goTo(i)} className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-muted/50">
                      <span className="text-[14.5px] font-semibold text-foreground">{shortLabel(st)}</span>
                      <span className="text-sm font-semibold text-primary">{answered(st.key) ? t('intakeForm.edit', 'Edit') : t('intakeForm.skipped', 'Skipped')}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-start gap-3 rounded-[20px] border border-border/70 bg-card p-4">
                <Checkbox
                  id="consent-to-treat"
                  checked={form.consent_to_treat}
                  onCheckedChange={(checked) => update('consent_to_treat', checked === true)}
                  className="mt-0.5"
                />
                <Label htmlFor="consent-to-treat" className="cursor-pointer text-[14.5px] leading-snug">
                  {t('intakeForm.consentShort', 'I agree to therapy with {{name}} through Theralink, and to share these answers with them.', { name: therapistName })}
                </Label>
              </div>
            </section>
          )}
        </div>

        <div className="mt-auto flex items-center gap-2.5 px-2 pt-6">
          {step > 0 && (
            <Button variant="outline" size="lg" className="h-[52px] rounded-full px-6" onClick={() => goTo(step - 1)}>
              {t('intakeForm.backStep', 'Back')}
            </Button>
          )}
          {current ? (
            <Button size="lg" className="h-[52px] flex-1 rounded-full bg-forest text-forest-foreground hover:bg-forest/90" disabled={!canNext} onClick={() => goTo(step + 1)}>
              {t('intakeForm.next', 'Next')}
            </Button>
          ) : (
            <Button size="lg" className="h-[52px] flex-1 rounded-full bg-forest text-forest-foreground hover:bg-forest/90" onClick={handleSubmit} disabled={saving || !form.consent_to_treat || STEPS.some((st) => !st.optional && !answered(st.key))}>
              {saving ? t('intakeForm.saving') : t('intakeForm.send', 'Send to {{name}}', { name: therapistName })}
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}
