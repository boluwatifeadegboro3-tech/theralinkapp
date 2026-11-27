import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from '@/hooks/use-toast';
import { ClipboardList } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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

interface IntakeFormRow {
  presenting_concerns: string | null;
  relevant_history: string | null;
  current_medications: string | null;
  safety_considerations: string | null;
  goals_for_therapy: string | null;
  consent_to_treat: boolean;
  client_age?: number | null;
}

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
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);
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
      const { data: tc } = await (supabase as any)
        .from('therapist_clients')
        .select('id, therapist_user_id')
        .eq('id', connectionId)
        .eq('client_user_id', user.id)
        .maybeSingle();
      if (!tc) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const { data: display } = await (supabase.rpc as any)('get_connected_therapist_display', {
        p_therapist_user_id: tc.therapist_user_id,
      }).maybeSingle();
      setTherapistName(display?.display_name || t('intakeForm.yourTherapist'));

      const { data: existing } = await (supabase as any)
        .from('client_intake_forms')
        .select('presenting_concerns, relevant_history, current_medications, safety_considerations, goals_for_therapy, consent_to_treat, client_age')
        .eq('therapist_client_id', connectionId)
        .eq('client_user_id', user.id)
        .maybeSingle();
      if (existing) {
        setForm(existing as IntakeFormRow);
        setBaseline(JSON.stringify(existing));
      }
      setLoading(false);
    })();
  }, [user, connectionId, t]);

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
      const { data: existingRow } = await supabase
        .from('client_intake_forms')
        .select('id')
        .eq('therapist_client_id', connectionId)
        .eq('client_user_id', user.id)
        .maybeSingle();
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

  if (notFound) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-3 text-center px-4">
        <p className="text-sm text-muted-foreground">{t('intakeForm.notFound')}</p>
        <Button variant="outline" onClick={() => navigate('/my-therapist')}>{t('intakeForm.back')}</Button>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col pb-28 md:pb-0">
      <PageHeader title={t('intakeForm.title')} fallback="/my-therapist" />
      <UnsavedChangesDialog guard={guard} whatIsLost={t('intakeForm.unsavedWhat', 'the answers you changed on this form')} />
      <DesktopShell>
        <main className="w-full px-4 py-6 max-w-2xl mx-auto space-y-4">
          <div>
            <h1 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" /> {t('intakeForm.title')}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {t('intakeForm.intro', { name: therapistName })}
            </p>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm"><label htmlFor="intake-age-edit">{t('intakeForm.age.label', 'Your age')}</label></CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                id="intake-age-edit"
                type="number"
                inputMode="numeric"
                min={0}
                max={120}
                className="w-28"
                value={form.client_age ?? ''}
                onChange={(e) => {
                  const v = e.target.value.replace(/[^0-9]/g, '').slice(0, 3);
                  const n = v ? Math.min(120, Number(v)) : null;
                  update('client_age', n);
                }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{t('intakeForm.presentingConcerns.label')}</CardTitle>
              <CardDescription>{t('intakeForm.presentingConcerns.hint')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={4}
                value={form.presenting_concerns ?? ''}
                onChange={(e) => update('presenting_concerns', e.target.value)}
                placeholder={t('intakeForm.presentingConcerns.placeholder')}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{t('intakeForm.relevantHistory.label')}</CardTitle>
              <CardDescription>{t('intakeForm.relevantHistory.hint')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={4}
                value={form.relevant_history ?? ''}
                onChange={(e) => update('relevant_history', e.target.value)}
                placeholder={t('intakeForm.relevantHistory.placeholder')}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{t('intakeForm.medications.label')}</CardTitle>
              <CardDescription>{t('intakeForm.medications.hint')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={2}
                value={form.current_medications ?? ''}
                onChange={(e) => update('current_medications', e.target.value)}
                placeholder={t('intakeForm.medications.placeholder')}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{t('intakeForm.safety.label')}</CardTitle>
              <CardDescription>{t('intakeForm.safety.hint')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={3}
                value={form.safety_considerations ?? ''}
                onChange={(e) => update('safety_considerations', e.target.value)}
                placeholder={t('intakeForm.safety.placeholder')}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{t('intakeForm.goals.label')}</CardTitle>
              <CardDescription>{t('intakeForm.goals.hint')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={3}
                value={form.goals_for_therapy ?? ''}
                onChange={(e) => update('goals_for_therapy', e.target.value)}
                placeholder={t('intakeForm.goals.placeholder')}
              />
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardContent className="p-4 flex items-start gap-3">
              <Checkbox
                id="consent-to-treat"
                checked={form.consent_to_treat}
                onCheckedChange={(checked) => update('consent_to_treat', checked === true)}
                className="mt-0.5"
              />
              <Label htmlFor="consent-to-treat" className="text-sm leading-snug cursor-pointer">
                {t('intakeForm.consentLabel', { name: therapistName })}
              </Label>
            </CardContent>
          </Card>

          <Button className="w-full" size="lg" onClick={handleSubmit} disabled={saving}>
            {saving ? t('intakeForm.saving') : t('intakeForm.submit')}
          </Button>
        </main>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
